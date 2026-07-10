<?php

namespace App\Services\ImageEditing;

readonly class EditImageData
{
    public function __construct(
        public string $prompt,
        public string $imageBytes,
        public string $mimeType,
        public string $inputUrl,
        public string $outputFormat = 'jpg',
        public int $numInferenceSteps = 30,
    ) {}
}
