<?php

namespace App\Services\ImageEditing;

interface ImageEditor
{
    /**
     * Edit the image and return a public URL of the result.
     *
     * @throws ImageEditingException
     */
    public function edit(EditImageData $data): string;
}
