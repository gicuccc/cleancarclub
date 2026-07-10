<?php

namespace App\Services\ImageEditing;

use Google\Auth\Credentials\ServiceAccountCredentials;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class GeminiImageEditor implements ImageEditor
{
    public function edit(EditImageData $data): string
    {
        if (config('services.gemini.simulate')) {
            sleep((int) config('services.gemini.simulate_delay_seconds', 10));

            return $data->inputUrl; // simulate mode: echo the uploaded image back
        }

        if (config('services.gemini.driver') !== 'vertex') {
            throw new ImageEditingException('Unsupported GEMINI_DRIVER: only "vertex" is implemented.');
        }

        $response = Http::withToken($this->accessToken())
            ->withOptions(['expect' => false]) // Google rejects Expect: 100-continue with 417 on large bodies
            ->timeout(120)
            ->retry(2, 500, throw: false)
            ->post($this->endpoint(), $this->payload($data));

        if ($response->failed()) {
            throw new ImageEditingException('Google Vertex AI request failed', $response->status(), $response->json());
        }

        return $this->storeOutputImage($response->json());
    }

    private function endpoint(): string
    {
        $project  = config('services.gemini.vertex.project_id');
        $location = config('services.gemini.vertex.location', 'global');
        $model    = config('services.gemini.image_model');

        $host = $location === 'global'
            ? 'aiplatform.googleapis.com'
            : "{$location}-aiplatform.googleapis.com";

        return "https://{$host}/v1/projects/{$project}/locations/{$location}/publishers/google/models/{$model}:generateContent";
    }

    private function payload(EditImageData $data): array
    {
        $imageConfig = array_filter([
            'imageSize'   => config('services.gemini.image_size'),
            'aspectRatio' => config('services.gemini.aspect_ratio'),
        ]);

        return [
            'contents' => [[
                'role'  => 'user',
                'parts' => [
                    ['inlineData' => [
                        'mimeType' => $data->mimeType,
                        'data'     => base64_encode($data->imageBytes),
                    ]],
                    ['text' => $this->prompt($data->prompt)],
                ],
            ]],
            'generationConfig' => array_filter([
                'responseModalities' => ['TEXT', 'IMAGE'],
                'imageConfig'        => $imageConfig,
            ]),
        ];
    }

    private function prompt(string $userPrompt): string
    {
        $template = file_get_contents(resource_path('prompts/nano-banana-color-change.md'));

        return str_replace('{{USER_PROMPT}}', trim($userPrompt), $template);
    }

    /**
     * Extract the generated image from the Vertex response and expose it as a
     * public URL, mirroring the Replicate flow.
     */
    private function storeOutputImage(array $response): string
    {
        $bytes = null;
        $mime  = 'image/png';
        foreach ($response['candidates'][0]['content']['parts'] ?? [] as $part) {
            if (isset($part['inlineData']['data'])) {
                $bytes = base64_decode($part['inlineData']['data']);
                $mime  = $part['inlineData']['mimeType'] ?? $mime;
                break;
            }
        }

        if ($bytes === null) {
            throw new ImageEditingException('Google Vertex AI returned no image', 502, $response);
        }

        $extension = match ($mime) {
            'image/jpeg' => 'jpg',
            'image/webp' => 'webp',
            default      => 'png',
        };

        $key = 'outputs/' . Str::uuid() . '.' . $extension;
        Storage::disk('s3')->put($key, $bytes, ['visibility' => 'public']);

        return Storage::disk('s3')->url($key);
    }

    private function accessToken(): string
    {
        $raw = trim((string) config('services.gemini.vertex.credentials_json'));

        // Accept the service account key as raw JSON or base64-encoded JSON
        if ($raw !== '' && !str_starts_with($raw, '{')) {
            $raw = base64_decode($raw, true) ?: $raw;
        }

        $keyJson = json_decode($raw, true);

        if (!is_array($keyJson)) {
            throw new ImageEditingException('VERTEX_CREDENTIALS_JSON is missing or not valid JSON (raw or base64-encoded).');
        }

        $credentials = new ServiceAccountCredentials(
            'https://www.googleapis.com/auth/cloud-platform',
            $keyJson
        );

        return $credentials->fetchAuthToken()['access_token'];
    }
}
