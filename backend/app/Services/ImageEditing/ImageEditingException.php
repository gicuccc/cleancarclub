<?php

namespace App\Services\ImageEditing;

use Exception;
use Illuminate\Http\JsonResponse;

class ImageEditingException extends Exception
{
    public function __construct(
        string $message,
        private readonly int $status = 500,
        private readonly mixed $errorPayload = null,
    ) {
        parent::__construct($message);
    }

    public function render(): JsonResponse
    {
        return response()->json(array_filter([
            'message' => $this->getMessage(),
            'status'  => $this->status,
            'error'   => $this->errorPayload,
        ], fn ($value) => $value !== null), $this->status);
    }
}
