<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ReplicateController extends Controller
{
    public function editImage(Request $request)
    {
        $validated = $request->validate([
            'prompt'              => 'required|string|max:2000',
            'image'               => 'required|file|image|mimes:jpg,jpeg,png,webp|max:25600', // 25MB
            'output_format'       => 'sometimes|string|in:jpg,png,webp',
            'num_inference_steps' => 'sometimes|integer|min:1|max:200',
        ]);

        $file = $request->file('image');
        if (!$file || !$file->isValid()) {
            return response()->json([
                'message' => 'Upload failed at PHP layer.',
                'php_error_code' => $file?->getError(),
                'php_error_message' => $file?->getErrorMessage(),
            ], 422);
        }

        $path = Storage::disk('s3')->put('uploads/' . $file->hashName(), file_get_contents($file), [
            'visibility' => 'public',
        ]);

        // Generate a time-limited public URL for Replicate to fetch
        $inputUrl = 'https://cleancarclub.s3.eu-north-1.amazonaws.com/uploads/' . $file->hashName();

        // --- Call Replicate with the S3 presigned URL ---
        $payload = [
            'input' => [
                'prompt'              => $validated['prompt'],
                'input_image'         => $inputUrl,
                'output_format'       => $validated['output_format'] ?? 'jpg',
                'num_inference_steps' => $validated['num_inference_steps'] ?? 30,
            ],
        ];

        $endpoint = 'https://api.replicate.com/v1/models/black-forest-labs/flux-kontext-dev/predictions';

        $response = Http::withToken(config('services.replicate.token'))
            ->withHeaders(['Prefer' => 'wait'])
            ->timeout(120)
            ->retry(2, 500)
            ->post($endpoint, $payload);

        if ($response->failed()) {
            return response()->json([
                'message' => 'Replicate API request failed',
                'status'  => $response->status(),
                'error'   => $response->json(),
            ], $response->status());
        }

        $data = $response->json();

        return response()->json([
            'url'       => $data['output'],
            'input_key' => $path, // S3 key we saved to (for auditing/cleanup)
            'input_url' => $inputUrl
        ]);
    }
}
