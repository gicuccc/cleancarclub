<?php

use App\Http\Controllers\Admin\AdminAuthController;
use App\Http\Controllers\Admin\AdminContentController;
use App\Http\Controllers\ImageEditController;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware('throttle:edit-image-1-per-minute')->post('/ai/editImage', [ImageEditController::class, 'editImage'])->withoutMiddleware(VerifyCsrfToken::class);

Route::prefix('admin')->group(function () {
    Route::get('/', [AdminAuthController::class, 'create'])->name('admin.login');
    Route::post('/', [AdminAuthController::class, 'store'])->middleware('guest')->name('admin.login.store');
    Route::get('/login', fn () => redirect()->route('admin.login'));

    Route::middleware(['auth', 'admin'])->group(function () {
        Route::get('/content', [AdminContentController::class, 'index'])->name('admin.content.index');
        Route::post('/content/{key}', [AdminContentController::class, 'update'])->name('admin.content.update');
        Route::post('/logout', [AdminAuthController::class, 'destroy'])->name('admin.logout');
    });
});
