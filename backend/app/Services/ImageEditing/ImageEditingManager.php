<?php

namespace App\Services\ImageEditing;

use Illuminate\Support\Manager;

/**
 * Resolves the AI image editing driver configured via AI_IMAGE_DRIVER.
 *
 * @method ImageEditor driver(?string $driver = null)
 */
class ImageEditingManager extends Manager
{
    public function getDefaultDriver(): string
    {
        return $this->config->get('services.ai_image.driver', 'replicate');
    }

    protected function createReplicateDriver(): ImageEditor
    {
        return new ReplicateImageEditor();
    }

    protected function createGoogleDriver(): ImageEditor
    {
        return new GeminiImageEditor();
    }
}
