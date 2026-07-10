<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContentSection;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminContentController extends Controller
{
    private const ADMIN_IMAGE_UPLOAD_LIMIT_KB = 65536; // 64 MB per image
    private const SITE_CONTENT_S3_PREFIX = 'site-content';

    public function index()
    {
        $sections = ContentSection::query()
            ->orderBy('title')
            ->get()
            ->keyBy('key');

        return view('admin.content.index', [
            'sections' => $sections,
        ]);
    }

    public function update(Request $request, string $key)
    {
        $section = ContentSection::query()->where('key', $key)->firstOrFail();
        $redirectTab = $this->sanitizeTabKey($request->input('redirect_tab'));
        $redirectServiceTab = $this->sanitizeTabKey($request->input('redirect_service_tab'));

        $content = match ($key) {
            'banners' => $this->updateBanners($request),
            'location' => $this->updateLocation($request),
            'socials' => $this->updateSocials($request),
            'home' => $this->updateImagesSection($request, $section, 'slides', 'existing_slides', 'remove_slides', 'home'),
            'about' => $this->updateAbout($request, $section),
            'portfolio' => $this->updateImagesSection($request, $section, 'images', 'existing_images', 'remove_images', 'portfolio'),
            'ai_colors' => $this->updateColors($request),
            'services' => $this->updateServices($request, $section),
            default => abort(404),
        };

        $section->update(['content' => $content]);

        return redirect()
            ->to($this->buildRedirectUrl($redirectTab, $redirectServiceTab))
            ->with('status', "{$section->title} updated.");
    }

    private function buildRedirectUrl(?string $tab, ?string $serviceTab): string
    {
        $params = [];

        if ($tab === 'services' && $serviceTab) {
            $params['service_tab'] = $serviceTab;
        }

        $url = route('admin.content.index', $params);

        if ($tab) {
            $url .= '#'.$tab;
        }

        return $url;
    }

    private function sanitizeTabKey(mixed $value): ?string
    {
        $value = preg_replace('/[^A-Za-z0-9_-]/', '', trim((string) $value));

        return $value !== '' ? $value : null;
    }

    private function updateBanners(Request $request): array
    {
        $data = $request->validate([
            'sale_text' => ['nullable', 'string'],
            'info_text' => ['nullable', 'string'],
        ]);

        return [
            'sale_text' => trim((string) ($data['sale_text'] ?? '')),
            'info_text' => trim((string) ($data['info_text'] ?? '')),
        ];
    }

    private function updateLocation(Request $request): array
    {
        $data = $request->validate([
            'address' => ['nullable', 'string'],
        ]);

        return [
            'address' => trim((string) ($data['address'] ?? '')),
        ];
    }

    private function updateSocials(Request $request): array
    {
        $data = $request->validate([
            'items' => ['array'],
            'items.*.platform' => ['nullable', 'string', 'max:50'],
            'items.*.url' => ['nullable', 'url', 'max:2048'],
        ]);

        $items = collect($data['items'] ?? [])
            ->map(function (array $item) {
                $platform = trim((string) ($item['platform'] ?? ''));
                $url = trim((string) ($item['url'] ?? ''));

                if ($platform === '' || $url === '') {
                    return null;
                }

                return [
                    'platform' => $platform,
                    'url' => $url,
                ];
            })
            ->filter()
            ->values()
            ->all();

        return ['items' => $items];
    }

    private function updateColors(Request $request): array
    {
        $data = $request->validate([
            'colors' => ['array'],
            'colors.*.name' => ['nullable', 'string', 'max:80'],
            'colors.*.variant_mode' => ['nullable', 'in:single,light_dark'],
            'colors.*.hex' => ['nullable', 'regex:/^#?[0-9A-Fa-f]{6}$/'],
            'colors.*.light_hex' => ['nullable', 'regex:/^#?[0-9A-Fa-f]{6}$/'],
            'colors.*.dark_hex' => ['nullable', 'regex:/^#?[0-9A-Fa-f]{6}$/'],
        ]);

        $colors = collect($data['colors'] ?? [])
            ->map(function (array $item) {
                $name = trim((string) ($item['name'] ?? ''));
                $variantMode = ($item['variant_mode'] ?? 'single') === 'light_dark' ? 'light_dark' : 'single';
                $hex = trim((string) ($item['hex'] ?? ''));
                $lightHex = trim((string) ($item['light_hex'] ?? ''));
                $darkHex = trim((string) ($item['dark_hex'] ?? ''));

                if ($name === '') {
                    return null;
                }

                if ($variantMode === 'light_dark') {
                    if ($lightHex === '' || $darkHex === '') {
                        return null;
                    }

                    return [
                        'name' => $name,
                        'variant_mode' => $variantMode,
                        'light_hex' => $this->normalizeHexColor($lightHex),
                        'dark_hex' => $this->normalizeHexColor($darkHex),
                    ];
                }

                if ($hex === '') {
                    return null;
                }

                return [
                    'name' => $name,
                    'variant_mode' => $variantMode,
                    'hex' => $this->normalizeHexColor($hex),
                ];
            })
            ->filter()
            ->values()
            ->all();

        return ['colors' => $colors];
    }

    private function normalizeHexColor(string $hex): string
    {
        $hex = trim($hex);

        return Str::startsWith($hex, '#') ? strtoupper($hex) : '#'.strtoupper($hex);
    }

    private function updateAbout(Request $request, ContentSection $contentSection): array
    {
        $data = $request->validate([
            'title' => ['nullable', 'string', 'max:120'],
            'watermark_text' => ['nullable', 'string', 'max:120'],
            'intro_text_1' => ['nullable', 'string'],
            'intro_text_2' => ['nullable', 'string'],
            'services_intro' => ['nullable', 'string'],
            'services_points_text' => ['nullable', 'string'],
            'closing_text' => ['nullable', 'string'],
            'background_image' => ['nullable', 'image', 'max:'.self::ADMIN_IMAGE_UPLOAD_LIMIT_KB],
            'background_existing_image' => ['nullable', 'string'],
            'background_existing_image_key' => ['nullable', 'string'],
            'background_remove_image' => ['nullable', 'boolean'],
            'section_one_image' => ['nullable', 'image', 'max:'.self::ADMIN_IMAGE_UPLOAD_LIMIT_KB],
            'section_one_existing_image' => ['nullable', 'string'],
            'section_one_existing_image_key' => ['nullable', 'string'],
            'section_one_remove_image' => ['nullable', 'boolean'],
            'section_two_image' => ['nullable', 'image', 'max:'.self::ADMIN_IMAGE_UPLOAD_LIMIT_KB],
            'section_two_existing_image' => ['nullable', 'string'],
            'section_two_existing_image_key' => ['nullable', 'string'],
            'section_two_remove_image' => ['nullable', 'boolean'],
        ]);

        $existingContent = $contentSection->content ?? [];
        $backgroundImage = $this->updateManagedImageField(
            $request,
            $data,
            'background',
            data_get($existingContent, 'background_image', [])
        );
        $sectionOneImage = $this->updateManagedImageField(
            $request,
            $data,
            'section_one',
            data_get($existingContent, 'section_one_image', [])
        );
        $sectionTwoImage = $this->updateManagedImageField(
            $request,
            $data,
            'section_two',
            data_get($existingContent, 'section_two_image', [])
        );

        $servicesPoints = collect(preg_split('/\r\n|\r|\n/', (string) ($data['services_points_text'] ?? '')) ?: [])
            ->map(fn (string $point) => trim($point))
            ->filter()
            ->values()
            ->all();

        return [
            'title' => trim((string) ($data['title'] ?? 'Despre Noi')),
            'watermark_text' => trim((string) ($data['watermark_text'] ?? 'Clean Car Club')),
            'intro_text_1' => trim((string) ($data['intro_text_1'] ?? '')),
            'intro_text_2' => trim((string) ($data['intro_text_2'] ?? '')),
            'services_intro' => trim((string) ($data['services_intro'] ?? '')),
            'services_points' => $servicesPoints,
            'closing_text' => trim((string) ($data['closing_text'] ?? '')),
            'background_image' => $backgroundImage,
            'section_one_image' => $sectionOneImage,
            'section_two_image' => $sectionTwoImage,
        ];
    }

    private function updateImagesSection(
        Request $request,
        ContentSection $contentSection,
        string $outputKey,
        string $existingKey,
        string $removeKey,
        ?string $s3Directory = null
    ): array {
        $data = $request->validate([
            $existingKey => ['array'],
            "{$existingKey}.*" => ['nullable', 'string'],
            $removeKey => ['array'],
            "{$removeKey}.*" => ['nullable', 'string'],
            'new_images' => ['array'],
            'new_images.*' => ['nullable', 'image', 'max:'.self::ADMIN_IMAGE_UPLOAD_LIMIT_KB],
        ]);

        $existingImages = collect(data_get($contentSection->content, $outputKey, []))
            ->filter(fn (array $image) => ! empty($image['image_url']))
            ->keyBy(fn (array $image) => $image['image_url']);
        $remove = collect($data[$removeKey] ?? [])->filter()->all();

        $images = collect($data[$existingKey] ?? [])
            ->filter(fn (?string $path) => $path && ! in_array($path, $remove, true))
            ->map(fn (string $path) => $existingImages->get($path, ['image_url' => $path]))
            ->values();

        foreach ($request->file('new_images', []) as $file) {
            if ($file instanceof UploadedFile) {
                $images->push(
                    $s3Directory
                        ? $this->storePublicS3Image($file, $s3Directory)
                        : ['image_url' => $this->storeImage($file)]
                );
            }
        }

        $removedImages = $existingImages->filter(
            fn (array $image, string $url) => ! $images->contains(fn (array $keptImage) => ($keptImage['image_url'] ?? null) === $url)
        );

        $removedImages->each(function (array $image) use ($s3Directory) {
            if ($s3Directory && ! empty($image['image_key'])) {
                Storage::disk('s3')->delete($image['image_key']);
            }
        });

        return [$outputKey => $images->values()->all()];
    }

    private function updateServices(Request $request, ContentSection $contentSection): array
    {
        $data = $request->validate([
            'sections' => ['array'],
            'sections.*.description' => ['nullable', 'string'],
            'sections.*.existing_image_key' => ['nullable', 'string'],
            'sections.*.remove_image' => ['nullable', 'boolean'],
            'sections.*.image' => ['nullable', 'image', 'max:'.self::ADMIN_IMAGE_UPLOAD_LIMIT_KB],
            'sections.*.items' => ['array'],
            'sections.*.items.*.title' => ['nullable', 'string', 'max:120'],
            'sections.*.items.*.description' => ['nullable', 'string'],
            'sections.*.items.*.price' => ['nullable', 'string', 'max:80'],
            'sections.*.items.*.existing_image' => ['nullable', 'string'],
            'sections.*.items.*.existing_image_key' => ['nullable', 'string'],
            'sections.*.items.*.remove_image' => ['nullable', 'boolean'],
            'sections.*.items.*.image' => ['nullable', 'image', 'max:'.self::ADMIN_IMAGE_UPLOAD_LIMIT_KB],
        ]);

        $sections = collect(data_get($contentSection->content, 'sections', []))
            ->map(function (array $existingSection, int $sectionIndex) use ($data, $request) {
                $section = Arr::get($data, "sections.{$sectionIndex}", []);
                $slug = trim((string) ($existingSection['slug'] ?? ''));
                $title = trim((string) ($existingSection['title'] ?? ''));

                if ($slug === '' || $title === '') {
                    return null;
                }

                $image = $existingSection['image_url'] ?? null;
                $imageKey = $existingSection['image_key'] ?? null;

                if ($section['remove_image'] ?? false) {
                    if ($imageKey) {
                        Storage::disk('s3')->delete($imageKey);
                    }

                    $image = null;
                    $imageKey = null;
                }

                $uploadedSectionImage = $request->file("sections.{$sectionIndex}.image");

                if ($uploadedSectionImage instanceof UploadedFile) {
                    if ($imageKey) {
                        Storage::disk('s3')->delete($imageKey);
                    }

                    $storedImage = $this->storePublicS3Image($uploadedSectionImage, 'services/sections');
                    $image = $storedImage['image_url'];
                    $imageKey = $storedImage['image_key'];
                }

                $items = collect($section['items'] ?? [])
                    ->map(function (array $item, int $itemIndex) use ($request, $sectionIndex) {
                        $itemTitle = trim((string) ($item['title'] ?? ''));
                        $itemDescription = trim((string) ($item['description'] ?? ''));
                        $price = trim((string) ($item['price'] ?? ''));

                        if ($itemTitle === '' && $itemDescription === '' && $price === '') {
                            return null;
                        }

                        $itemImage = null;
                        $itemImageKey = null;

                        if (! ($item['remove_image'] ?? false) && ! empty($item['existing_image'])) {
                            $itemImage = $item['existing_image'];
                            $itemImageKey = $item['existing_image_key'] ?? null;
                        }

                        if ($item['remove_image'] ?? false) {
                            if ($item['existing_image_key'] ?? null) {
                                Storage::disk('s3')->delete($item['existing_image_key']);
                            }

                            $itemImage = null;
                            $itemImageKey = null;
                        }

                        $uploadedItemImage = $request->file("sections.{$sectionIndex}.items.{$itemIndex}.image");

                        if ($uploadedItemImage instanceof UploadedFile) {
                            if ($itemImageKey) {
                                Storage::disk('s3')->delete($itemImageKey);
                            }

                            $storedItemImage = $this->storePublicS3Image($uploadedItemImage, 'services/items');
                            $itemImage = $storedItemImage['image_url'];
                            $itemImageKey = $storedItemImage['image_key'];
                        }

                        return [
                            'title' => $itemTitle,
                            'description' => $itemDescription,
                            'price' => $price,
                            'image_url' => $itemImage,
                            'image_key' => $itemImageKey,
                        ];
                    })
                    ->filter()
                    ->values()
                    ->all();

                return [
                    'slug' => $slug,
                    'title' => $title,
                    'description' => trim((string) ($section['description'] ?? ($existingSection['description'] ?? ''))),
                    'image_url' => $image,
                    'image_key' => $imageKey,
                    'items' => $items,
                ];
            })
            ->filter()
            ->values()
            ->all();

        return ['sections' => $sections];
    }

    private function storeImage(UploadedFile $file): string
    {
        $directory = public_path('uploads/site-content');

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $filename = now()->format('YmdHis').'-'.Str::random(12).'.'.$file->getClientOriginalExtension();
        $file->move($directory, $filename);

        return '/uploads/site-content/'.$filename;
    }

    private function updateManagedImageField(
        Request $request,
        array $data,
        string $prefix,
        array $existingImage = []
    ): array {
        $image = [
            'image_url' => $existingImage['image_url'] ?? null,
            'image_key' => $existingImage['image_key'] ?? null,
        ];

        if ($data["{$prefix}_remove_image"] ?? false) {
            if ($image['image_key']) {
                Storage::disk('s3')->delete($image['image_key']);
            }

            return [
                'image_url' => null,
                'image_key' => null,
            ];
        }

        $uploadedImage = $request->file("{$prefix}_image");

        if ($uploadedImage instanceof UploadedFile) {
            if ($image['image_key']) {
                Storage::disk('s3')->delete($image['image_key']);
            }

            return $this->storePublicS3Image($uploadedImage, "about/{$prefix}");
        }

        return $image;
    }

    private function storePublicS3Image(UploadedFile $file, string $directory): array
    {
        $filename = now()->format('YmdHis').'-'.Str::random(12).'.'.$file->getClientOriginalExtension();
        $path = trim(self::SITE_CONTENT_S3_PREFIX.'/'.$directory, '/').'/'.$filename;

        Storage::disk('s3')->put($path, file_get_contents($file), [
            'visibility' => 'public',
            'ContentType' => $file->getMimeType(),
        ]);

        return [
            'image_url' => Storage::disk('s3')->url($path),
            'image_key' => $path,
        ];
    }
}
