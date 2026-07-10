<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EditImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'prompt'              => 'required|string|max:2000',
            'image'               => 'required|file|image|mimes:jpg,jpeg,png,webp|max:25600', // 25MB
            'output_format'       => 'sometimes|string|in:jpg,png,webp',
            'num_inference_steps' => 'sometimes|integer|min:1|max:200',
        ];
    }
}
