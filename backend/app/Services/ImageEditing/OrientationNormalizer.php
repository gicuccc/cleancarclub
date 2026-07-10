<?php

namespace App\Services\ImageEditing;

use Illuminate\Http\UploadedFile;

class OrientationNormalizer
{
    /**
     * Returns [bytes, mimeType] with the EXIF orientation applied to the pixels
     * and the EXIF tag dropped, so every consumer sees the upright image.
     */
    public function normalize(UploadedFile $file): array
    {
        $bytes = file_get_contents($file);
        $mime  = $file->getMimeType();

        if ($mime !== 'image/jpeg' || !function_exists('exif_read_data') || !function_exists('imagecreatefromstring')) {
            return [$bytes, $mime];
        }

        $orientation = (int) (@exif_read_data($file->getRealPath())['Orientation'] ?? 1);
        if ($orientation <= 1) {
            return [$bytes, $mime];
        }

        $image = @imagecreatefromstring($bytes);
        if ($image === false) {
            return [$bytes, $mime];
        }

        switch ($orientation) {
            case 2: imageflip($image, IMG_FLIP_HORIZONTAL); break;
            case 3: $image = imagerotate($image, 180, 0); break;
            case 4: imageflip($image, IMG_FLIP_VERTICAL); break;
            case 5: $image = imagerotate($image, -90, 0); imageflip($image, IMG_FLIP_HORIZONTAL); break;
            case 6: $image = imagerotate($image, -90, 0); break;
            case 7: $image = imagerotate($image, 90, 0); imageflip($image, IMG_FLIP_HORIZONTAL); break;
            case 8: $image = imagerotate($image, 90, 0); break;
        }

        ob_start();
        imagejpeg($image, null, 92);
        $bytes = ob_get_clean();
        imagedestroy($image);

        return [$bytes, 'image/jpeg'];
    }
}
