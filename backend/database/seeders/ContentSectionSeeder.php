<?php

namespace Database\Seeders;

use App\Models\ContentSection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class ContentSectionSeeder extends Seeder
{
    public function run(): void
    {
        $serviceSections = $this->buildServiceSections();

        $sections = [
            'banners' => [
                'title' => 'Banners',
                'content' => [
                    'sale_text' => '',
                    'info_text' => '',
                ],
            ],
            'location' => [
                'title' => 'Location',
                'content' => [
                    'address' => 'Strada de actualizat din admin',
                ],
            ],
            'socials' => [
                'title' => 'Social Links',
                'content' => [
                    'items' => [
                        ['platform' => 'instagram', 'url' => ''],
                        ['platform' => 'tiktok', 'url' => ''],
                    ],
                ],
            ],
            'home' => [
                'title' => 'Homepage Slides',
                'content' => [
                    'slides' => [],
                ],
            ],
            'about' => [
                'title' => 'About Us',
                'content' => [
                    'title' => 'Despre Noi',
                    'watermark_text' => 'Clean Car Club',
                    'intro_text_1' => 'Suntem o echipa tanara si pasionata, cu un singur scop: sa facem fiecare masina sa intoarca priviri.',
                    'intro_text_2' => 'Am patruns cu determinare intr-o piata auto competitiva, bazandu-ne pe atentia la detalii, profesionalism si dorinta constanta de a inova.',
                    'services_intro' => 'La Clean Car Club, fiecare proiect este tratat ca fiind unic. Serviciile noastre imbina standardele premium cu pasiunea pentru perfectiune:',
                    'services_points' => [
                        'Tuning estetic & montaj elemente personalizate',
                        'Colantari auto & PPF',
                        'Detailing interior & exterior la nivel profesionist',
                        'Protectii ceramice pentru durabilitate si stralucire',
                        'Reconditionari care redau frumusetea originala a masinii tale',
                    ],
                    'closing_text' => "Pentru noi, fiecare detaliu conteaza.\nFie ca iti doresti protectie, un aspect fresh sau un design custom.\nGarantam precizie, creativitate si pasiune la fiecare pas.",
                    'background_image' => $this->uploadSeedImage('../cleancarclub/src/assets/detailing.jpg', 'about/seed/background'),
                    'section_one_image' => $this->uploadSeedImage('../cleancarclub/src/assets/M2_PROJECT.png', 'about/seed/section-one'),
                    'section_two_image' => $this->uploadSeedImage('../cleancarclub/src/assets/mercedes.png', 'about/seed/section-two'),
                ],
            ],
            'services' => [
                'title' => 'Services',
                'content' => [
                    'sections' => $serviceSections,
                ],
            ],
            'portfolio' => [
                'title' => 'Portfolio',
                'content' => [
                    'images' => [],
                ],
            ],
            'ai_colors' => [
                'title' => 'AI Colors',
                'content' => [
                    'colors' => [
                        ['name' => 'red', 'variant_mode' => 'light_dark', 'light_hex' => '#EF4444', 'dark_hex' => '#991B1B'],
                        ['name' => 'blue', 'variant_mode' => 'light_dark', 'light_hex' => '#3B82F6', 'dark_hex' => '#1D4ED8'],
                        ['name' => 'black', 'variant_mode' => 'single', 'hex' => '#111827'],
                    ],
                ],
            ],
        ];

        foreach ($sections as $key => $section) {
            ContentSection::query()->updateOrCreate(
                ['key' => $key],
                $section,
            );
        }
    }

    private function buildServiceSections(): array
    {
        return [
            [
                'slug' => 'ppf',
                'title' => 'PPF',
                'description' => 'Protectie transparenta pentru zonele expuse, aplicata cu precizie pentru a pastra finisajul original al masinii.',
                ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/ppf.jpeg', 'services/seed/ppf/section'),
                'items' => [
                    [
                        'title' => 'Fullbody PPF',
                        'description' => 'Protectie completa pentru caroserie, gandita pentru masinile care sunt conduse zilnic sau expuse intens.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/ppf.jpeg', 'services/seed/ppf/items/fullbody'),
                    ],
                    [
                        'title' => 'Zone esentiale',
                        'description' => 'Capota, bara, aripi si alte zone vulnerabile, configurate in functie de masina si utilizare.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/ppf/gts.avif', 'services/seed/ppf/items/zones'),
                    ],
                ],
            ],
            [
                'slug' => 'chrome-delete',
                'title' => 'Chrome Delete',
                'description' => 'Eliminam elementele cromate pentru un look mai agresiv si mai coerent, folosind materiale rezistente la exterior.',
                ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/chrome-delete.jpg', 'services/seed/chrome-delete/section'),
                'items' => [
                    [
                        'title' => 'Pachet complet',
                        'description' => 'Rame geamuri, grila, ornamente si alte accente cromate tratate unitar.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/chrome-delete.jpg', 'services/seed/chrome-delete/items/full'),
                    ],
                ],
            ],
            [
                'slug' => 'polis',
                'title' => 'Polis si ceramica',
                'description' => 'Corectii de vopsea si protectie ceramica pentru luciu, profunzime si intretinere mai usoara.',
                ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/polis.jpeg', 'services/seed/polis/section'),
                'items' => [
                    [
                        'title' => 'Silver',
                        'description' => 'Refresh vizual si protectie pentru masini care au nevoie de o imbunatatire rapida si curata.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/polis.jpeg', 'services/seed/polis/items/silver'),
                    ],
                    [
                        'title' => 'Gold',
                        'description' => 'Pachet mai complex, cu atentie sporita pentru defecte si protectie extinsa.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/detailing.jpg', 'services/seed/polis/items/gold'),
                    ],
                    [
                        'title' => 'Platinum',
                        'description' => 'Nivel premium pentru rezultate cat mai aproape de show-car.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/gt3.avif', 'services/seed/polis/items/platinum'),
                    ],
                ],
            ],
            [
                'slug' => 'detailing',
                'title' => 'Detailing',
                'description' => 'Curatare si reconditionare interior/exterior pentru un aspect proaspat, curat si atent finisat.',
                ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/detailing.jpeg', 'services/seed/detailing/section'),
                'items' => [
                    [
                        'title' => 'Interior detailing',
                        'description' => 'Curatare profunda, finisaje si atentie la fiecare suprafata de contact.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/detailing.jpeg', 'services/seed/detailing/items/interior'),
                    ],
                ],
            ],
            [
                'slug' => 'colant',
                'title' => 'Colantare',
                'description' => 'Schimbare de look cu folii premium, montate curat si configurate dupa stilul masinii tale.',
                ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/colantare.jpg', 'services/seed/colant/section'),
                'items' => [
                    [
                        'title' => 'Gloss',
                        'description' => 'Finisaj lucios, curat si clar pentru un look OEM sau statement.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/bento/colantare.jpg', 'services/seed/colant/items/gloss'),
                    ],
                    [
                        'title' => 'Satin / Matte',
                        'description' => 'Texturi premium pentru un rezultat mai tehnic si mai puternic vizual.',
                        'price' => 'Pret la cerere',
                        ...$this->uploadSeedImage('../cleancarclub/src/assets/m4-wrap.png', 'services/seed/colant/items/satin'),
                    ],
                ],
            ],
        ];
    }

    private function uploadSeedImage(string $relativeSourcePath, string $targetWithoutExtension): array
    {
        $sourcePath = base_path($relativeSourcePath);

        if (! is_file($sourcePath)) {
            return [
                'image_url' => null,
                'image_key' => null,
            ];
        }

        $extension = pathinfo($sourcePath, PATHINFO_EXTENSION) ?: 'jpg';
        $targetPath = 'site-content/'.trim($targetWithoutExtension, '/').'.'.$extension;

        Storage::disk('s3')->put($targetPath, file_get_contents($sourcePath), [
            'visibility' => 'public',
            'ContentType' => mime_content_type($sourcePath) ?: 'image/jpeg',
        ]);

        return [
            'image_url' => Storage::disk('s3')->url($targetPath),
            'image_key' => $targetPath,
        ];
    }
}
