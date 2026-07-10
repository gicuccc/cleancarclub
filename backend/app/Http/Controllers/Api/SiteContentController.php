<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentSection;

class SiteContentController extends Controller
{
    public function index()
    {
        $sections = ContentSection::query()
            ->get()
            ->mapWithKeys(fn (ContentSection $section) => [
                $section->key => $section->content ?? [],
            ]);

        return response()->json($sections);
    }
}
