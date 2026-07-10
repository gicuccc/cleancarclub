<?php

namespace App\Http\Controllers;

use App\Http\Requests\EditImageRequest;
use App\Services\ImageEditing\EditImageData;
use App\Services\ImageEditing\ImageEditingManager;
use App\Services\ImageEditing\OrientationNormalizer;
use Illuminate\Support\Facades\Storage;

class ImageEditController extends Controller
{
    public function __construct(
        private readonly ImageEditingManager $editors,
        private readonly OrientationNormalizer $orientationNormalizer,
    ) {}

    public function editImage(EditImageRequest $request)
    {
        $file = $request->file('image');
        if (!$file || !$file->isValid()) {
            return response()->json([
                'message' => 'Upload failed at PHP layer.',
                'php_error_code' => $file?->getError(),
                'php_error_message' => $file?->getErrorMessage(),
            ], 422);
        }

        // Bake the EXIF orientation into the pixels so the AI provider and the
        // browser see the image the same way (phone photos are often stored rotated)
        [$imageBytes, $mimeType] = $this->orientationNormalizer->normalize($file);

        $inputKey = 'uploads/' . $file->hashName();
        Storage::disk('s3')->put($inputKey, $imageBytes, ['visibility' => 'public']);
        $inputUrl = Storage::disk('s3')->url($inputKey);

        $outputUrl = $this->editors->driver()->edit(new EditImageData(
            prompt: $request->validated('prompt'),
            imageBytes: $imageBytes,
            mimeType: $mimeType,
            inputUrl: $inputUrl,
            outputFormat: $request->validated('output_format') ?? 'jpg',
            numInferenceSteps: (int) ($request->validated('num_inference_steps') ?? 30),
        ));

        return response()->json([
            'url'       => $outputUrl,
            'input_key' => $inputKey, // S3 key we saved to (for auditing/cleanup)
            'input_url' => $inputUrl,
        ]);
    }
}
