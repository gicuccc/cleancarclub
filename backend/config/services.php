<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'replicate' => [
        'token' => env('REPLICATE_API_TOKEN'),
    ],

    'ai_image' => [
        // 'replicate' (flux-kontext-dev) or 'google' (Nano Banana Pro via Vertex AI)
        'driver' => env('AI_IMAGE_DRIVER', 'replicate'),
    ],

    'gemini' => [
        'driver' => env('GEMINI_DRIVER', 'vertex'),
        'image_model' => env('GEMINI_IMAGE_MODEL', 'gemini-3-pro-image-preview'),
        'simulate' => env('GEMINI_SIMULATE', false),
        'simulate_delay_seconds' => env('GEMINI_SIMULATE_DELAY_SECONDS', 10),
        'image_size' => env('GEMINI_IMAGE_SIZE', '2K'),
        'aspect_ratio' => env('GEMINI_ASPECT_RATIO'),
        'vertex' => [
            'project_id' => env('VERTEX_PROJECT_ID'),
            'location' => env('VERTEX_LOCATION', 'global'),
            'credentials_json' => env('VERTEX_CREDENTIALS_JSON'),
        ],
    ],

];
