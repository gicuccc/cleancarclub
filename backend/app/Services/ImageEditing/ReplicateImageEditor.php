<?php

namespace App\Services\ImageEditing;

use Illuminate\Support\Facades\Http;

class ReplicateImageEditor implements ImageEditor
{
    private const ENDPOINT = 'https://api.replicate.com/v1/models/black-forest-labs/flux-kontext-dev/predictions';

    public function edit(EditImageData $data): string
    {
        $response = Http::withToken(config('services.replicate.token'))
            ->withHeaders(['Prefer' => 'wait'])
            ->timeout(120)
            ->retry(2, 500, throw: false)
            ->post(self::ENDPOINT, [
                'input' => [
                    'prompt'              => $data->prompt,
                    'input_image'         => $data->inputUrl,
                    'output_format'       => $data->outputFormat,
                    'num_inference_steps' => $data->numInferenceSteps,
                ],
            ]);

        if ($response->failed()) {
            throw new ImageEditingException('Replicate API request failed', $response->status(), $response->json());
        }

        return $response->json('output');
    }
}
