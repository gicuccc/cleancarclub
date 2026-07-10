<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('edit-image-1-per-minute', function (Request $request) {
            return Limit::perMinute(1)
                ->by($request->ip())
                ->response(function () use ($request) {
                    return response()->json([
                        'message' => 'Easy there, artist 🎨 — 1 request per minute per IP.',
                        'ip'      => $request->ip(),
                    ], 429);
                });
        });
    }
}
