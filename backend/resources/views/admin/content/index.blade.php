@extends('admin.layout', ['title' => 'Content'])

@php
    $banners = $sections['banners']->content ?? [];
    $location = $sections['location']->content ?? [];
    $socials = $sections['socials']->content['items'] ?? [];
    $homeSlides = $sections['home']->content['slides'] ?? [];
    $about = $sections['about']->content ?? [];
    $services = $sections['services']->content['sections'] ?? [];
    $portfolioImages = $sections['portfolio']->content['images'] ?? [];
    $colors = $sections['ai_colors']->content['colors'] ?? [];
    $aboutPointsText = implode("\n", $about['services_points'] ?? []);
@endphp

@section('content')
    <style>
        .tab-layout {
            display: grid;
            gap: 20px;
            grid-template-columns: 280px minmax(0, 1fr);
            align-items: start;
        }
        .tab-rail {
            position: sticky;
            top: 24px;
            display: grid;
            gap: 10px;
            padding: 14px;
        }
        .tab-button {
            width: 100%;
            text-align: left;
            border-radius: 16px;
            background: transparent;
            color: var(--muted);
            border: 1px solid transparent;
            padding: 14px 16px;
            transition: 180ms ease;
        }
        .tab-button:hover {
            color: var(--text);
            border-color: var(--line);
            background: rgba(255, 255, 255, 0.04);
        }
        .tab-button.is-active {
            color: var(--text);
            background: linear-gradient(180deg, rgba(212, 255, 63, 0.12), rgba(255, 255, 255, 0.04));
            border-color: rgba(212, 255, 63, 0.24);
            box-shadow: inset 0 0 0 1px rgba(212, 255, 63, 0.1);
        }
        .tab-button strong {
            display: block;
            font-size: 15px;
            margin-bottom: 4px;
        }
        .tab-button span {
            display: block;
            font-size: 13px;
            line-height: 1.45;
        }
        .tab-panel {
            display: none;
        }
        .tab-panel.is-active {
            display: block;
        }
        .service-tab-layout {
            display: grid;
            gap: 18px;
            grid-template-columns: 220px minmax(0, 1fr);
            align-items: start;
        }
        .service-tab-rail {
            display: grid;
            gap: 10px;
            padding: 12px;
        }
        .service-tab-button {
            width: 100%;
            text-align: left;
            border-radius: 14px;
            background: rgba(255, 255, 255, 0.03);
            color: var(--muted);
            border: 1px solid var(--line);
            padding: 12px 14px;
            transition: 180ms ease;
        }
        .service-tab-button:hover {
            color: var(--text);
            border-color: rgba(212, 255, 63, 0.18);
            background: rgba(255, 255, 255, 0.05);
        }
        .service-tab-button.is-active {
            color: var(--text);
            border-color: rgba(212, 255, 63, 0.26);
            background: linear-gradient(180deg, rgba(212, 255, 63, 0.1), rgba(255, 255, 255, 0.04));
            box-shadow: inset 0 0 0 1px rgba(212, 255, 63, 0.08);
        }
        .service-tab-button strong {
            display: block;
            font-size: 14px;
        }
        .service-tab-button span {
            display: block;
            font-size: 12px;
            margin-top: 4px;
            line-height: 1.45;
        }
        .service-tab-panel {
            display: none;
        }
        .service-tab-panel.is-active {
            display: block;
        }
        .service-editor {
            display: grid;
            gap: 18px;
        }
        .service-overview {
            display: grid;
            gap: 16px;
            grid-template-columns: minmax(0, 1.2fr) minmax(280px, 0.8fr);
            align-items: start;
        }
        .service-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 12px;
        }
        .service-chip {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 8px 12px;
            border-radius: 999px;
            border: 1px solid var(--line);
            background: rgba(255, 255, 255, 0.04);
            color: var(--muted);
            font-size: 13px;
        }
        .service-chip strong {
            color: var(--text);
            font-size: 12px;
            letter-spacing: 0.04em;
            text-transform: uppercase;
        }
        .service-editor label textarea {
            min-height: 150px;
        }
        .service-media-card {
            display: grid;
            gap: 14px;
        }
        .service-items-shell {
            display: grid;
            gap: 14px;
        }
        .service-items-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding-bottom: 4px;
        }
        .service-items-title {
            margin: 0;
            font-size: 18px;
        }
        .service-items-copy {
            margin: 4px 0 0;
            color: var(--muted);
            font-size: 13px;
        }
        .service-item-card {
            display: grid;
            gap: 14px;
            padding: 18px;
        }
        .service-item-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
        }
        .service-item-heading {
            margin: 0;
            font-size: 16px;
        }
        .service-item-subtitle {
            margin: 4px 0 0;
            color: var(--muted);
            font-size: 13px;
        }
        .service-savebar {
            display: flex;
            justify-content: flex-end;
            padding-top: 6px;
        }
        .color-field {
            display: grid;
            gap: 8px;
        }
        .color-picker-input {
            width: 100%;
            min-height: 52px;
            padding: 6px;
            cursor: pointer;
        }
        .color-hex-hint {
            font-size: 12px;
            color: var(--muted);
        }
        .color-mode-fields {
            display: grid;
            gap: 16px;
        }
        .color-mode-fields[hidden] {
            display: none;
        }
        @media (max-width: 960px) {
            .tab-layout {
                grid-template-columns: 1fr;
            }
            .tab-rail {
                position: static;
                grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
            }
            .service-tab-layout {
                grid-template-columns: 1fr;
            }
            .service-tab-rail {
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            }
            .service-overview {
                grid-template-columns: 1fr;
            }
            .service-items-header,
            .service-item-header {
                align-items: flex-start;
                flex-direction: column;
            }
            .service-savebar {
                justify-content: stretch;
            }
            .service-savebar button {
                width: 100%;
            }
        }
    </style>

    <div class="topbar">
        <div>
            <div class="badge">Admin Platform</div>
            <h1 class="section-title" style="margin-top: 12px;">Site content</h1>
            <p class="section-copy" style="margin-bottom: 0;">This replaces the old Shopify-managed content for the public site, while products remain in Shopify.</p>
        </div>
        <form method="post" action="{{ route('admin.logout') }}">
            @csrf
            <button type="submit" class="button-secondary">Logout</button>
        </form>
    </div>

    @if (session('status'))
        <div class="alert alert-success">{{ session('status') }}</div>
    @endif

    @if ($errors->any())
        <div class="alert alert-error">{{ $errors->first() }}</div>
    @endif

    <div class="tab-layout">
        <aside class="card tab-rail" aria-label="Content sections" role="tablist">
            <button type="button" class="tab-button is-active" data-tab-button="banners" role="tab" aria-selected="true" aria-controls="tab-panel-banners">
                <strong>Banners</strong>
                <span>Sale and info strips.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="location" role="tab" aria-selected="false" aria-controls="tab-panel-location">
                <strong>Location</strong>
                <span>Address shown in the footer.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="socials" role="tab" aria-selected="false" aria-controls="tab-panel-socials">
                <strong>Social Links</strong>
                <span>Homepage embeds and footer links.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="home" role="tab" aria-selected="false" aria-controls="tab-panel-home">
                <strong>Homepage Slides</strong>
                <span>Hero slideshow images.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="about" role="tab" aria-selected="false" aria-controls="tab-panel-about">
                <strong>About Us</strong>
                <span>About page text and image slots.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="services" role="tab" aria-selected="false" aria-controls="tab-panel-services">
                <strong>Services</strong>
                <span>Service sections, copy, and images.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="portfolio" role="tab" aria-selected="false" aria-controls="tab-panel-portfolio">
                <strong>Portfolio</strong>
                <span>Gallery uploads for the masonry grid.</span>
            </button>
            <button type="button" class="tab-button" data-tab-button="ai_colors" role="tab" aria-selected="false" aria-controls="tab-panel-ai_colors">
                <strong>AI Colors</strong>
                <span>Color presets for the AI page.</span>
            </button>
        </aside>

        <div class="grid">
        <section class="section-block tab-panel is-active" data-tab-panel="banners" id="tab-panel-banners" role="tabpanel">
            <h2 class="section-title">Banners</h2>
            <p class="section-copy">Top-of-site sale and information banners.</p>
            <form method="post" action="{{ route('admin.content.update', 'banners') }}" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="banners" data-redirect-tab>
                <div class="grid-2">
                    <label>
                        Sale banner
                        <textarea name="sale_text">{{ old('sale_text', $banners['sale_text'] ?? '') }}</textarea>
                    </label>
                    <label>
                        Info banner
                        <textarea name="info_text">{{ old('info_text', $banners['info_text'] ?? '') }}</textarea>
                    </label>
                </div>
                <div><button type="submit">Save banners</button></div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="location" id="tab-panel-location" role="tabpanel" hidden>
            <h2 class="section-title">Location</h2>
            <form method="post" action="{{ route('admin.content.update', 'location') }}" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="location" data-redirect-tab>
                <label>
                    Address
                    <textarea name="address">{{ old('address', $location['address'] ?? '') }}</textarea>
                </label>
                <div><button type="submit">Save address</button></div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="socials" id="tab-panel-socials" role="tabpanel" hidden>
            <h2 class="section-title">Social links</h2>
            <p class="section-copy">Used in the homepage feed and footer links.</p>
            <form method="post" action="{{ route('admin.content.update', 'socials') }}" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="socials" data-redirect-tab>
                <div class="stack" data-repeat-root="socials">
                    @foreach ($socials as $index => $social)
                        <div class="item-card" data-repeat-item>
                            <div class="grid-2">
                                <label>
                                    Platform
                                    <input type="text" name="items[{{ $index }}][platform]" value="{{ $social['platform'] ?? '' }}">
                                </label>
                                <label>
                                    URL
                                    <input type="url" name="items[{{ $index }}][url]" value="{{ $social['url'] ?? '' }}">
                                </label>
                            </div>
                            <div class="item-actions">
                                <button type="button" class="button-danger" data-remove-item>Remove</button>
                            </div>
                        </div>
                    @endforeach
                </div>
                <div class="item-actions" style="justify-content: flex-start;">
                    <button type="button" class="button-secondary" data-add-social>Add social</button>
                    <button type="submit">Save socials</button>
                </div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="home" id="tab-panel-home" role="tabpanel" hidden>
            <h2 class="section-title">Homepage slides</h2>
            <p class="section-copy">Upload the hero slideshow images for the homepage.</p>
            <form method="post" action="{{ route('admin.content.update', 'home') }}" enctype="multipart/form-data" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="home" data-redirect-tab>
                @if ($homeSlides)
                    <div class="preview-grid">
                        @foreach ($homeSlides as $index => $slide)
                            <div class="item-card">
                                <img src="{{ $slide['image_url'] }}" alt="Homepage slide {{ $index + 1 }}">
                                <input type="hidden" name="existing_slides[]" value="{{ $slide['image_url'] }}">
                                <label style="margin-top: 10px; grid-template-columns: auto 1fr; align-items: center;">
                                    <input type="checkbox" name="remove_slides[]" value="{{ $slide['image_url'] }}" style="width: auto;">
                                    Remove this slide
                                </label>
                            </div>
                        @endforeach
                    </div>
                @endif
                <label>
                    Upload new slides
                    <input type="file" name="new_images[]" accept="image/*" multiple>
                </label>
                <div><button type="submit">Save homepage slides</button></div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="about" id="tab-panel-about" role="tabpanel" hidden>
            <h2 class="section-title">About Us</h2>
            <p class="section-copy">Manage the text and fixed image slots used on the public About page.</p>
            <form method="post" action="{{ route('admin.content.update', 'about') }}" enctype="multipart/form-data" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="about" data-redirect-tab>

                <div class="grid-2">
                    <label>
                        Page title
                        <input type="text" name="title" value="{{ old('title', $about['title'] ?? 'Despre Noi') }}">
                    </label>
                    <label>
                        Watermark text
                        <input type="text" name="watermark_text" value="{{ old('watermark_text', $about['watermark_text'] ?? 'Clean Car Club') }}">
                    </label>
                </div>

                <div class="grid-2">
                    <label>
                        Intro paragraph 1
                        <textarea name="intro_text_1">{{ old('intro_text_1', $about['intro_text_1'] ?? '') }}</textarea>
                    </label>
                    <label>
                        Intro paragraph 2
                        <textarea name="intro_text_2">{{ old('intro_text_2', $about['intro_text_2'] ?? '') }}</textarea>
                    </label>
                </div>

                <div class="grid-2">
                    <div class="item-card service-media-card">
                        <div>
                            <h3 class="service-items-title">Background image</h3>
                            <p class="service-items-copy">Low-opacity background image behind the About page.</p>
                        </div>
                        @if (!empty($about['background_image']['image_url']))
                            <img class="image-preview" src="{{ $about['background_image']['image_url'] }}" alt="About background image">
                        @endif
                        <input type="hidden" name="background_existing_image" value="{{ $about['background_image']['image_url'] ?? '' }}">
                        <input type="hidden" name="background_existing_image_key" value="{{ $about['background_image']['image_key'] ?? '' }}">
                        <label>
                            Replace image
                            <input type="file" name="background_image" accept="image/*">
                        </label>
                        <label style="grid-template-columns: auto 1fr; align-items: center;">
                            <input type="checkbox" name="background_remove_image" value="1" style="width: auto;">
                            Remove current image
                        </label>
                    </div>

                    <div class="item-card service-media-card">
                        <div>
                            <h3 class="service-items-title">First section image</h3>
                            <p class="service-items-copy">Image shown next to the opening About paragraphs.</p>
                        </div>
                        @if (!empty($about['section_one_image']['image_url']))
                            <img class="image-preview" src="{{ $about['section_one_image']['image_url'] }}" alt="About section one image">
                        @endif
                        <input type="hidden" name="section_one_existing_image" value="{{ $about['section_one_image']['image_url'] ?? '' }}">
                        <input type="hidden" name="section_one_existing_image_key" value="{{ $about['section_one_image']['image_key'] ?? '' }}">
                        <label>
                            Replace image
                            <input type="file" name="section_one_image" accept="image/*">
                        </label>
                        <label style="grid-template-columns: auto 1fr; align-items: center;">
                            <input type="checkbox" name="section_one_remove_image" value="1" style="width: auto;">
                            Remove current image
                        </label>
                    </div>
                </div>

                <div class="grid-2">
                    <label>
                        Services intro text
                        <textarea name="services_intro">{{ old('services_intro', $about['services_intro'] ?? '') }}</textarea>
                    </label>
                    <label>
                        Services bullet points
                        <textarea name="services_points_text" placeholder="One bullet point per line.">{{ old('services_points_text', $aboutPointsText) }}</textarea>
                    </label>
                </div>

                <div class="grid-2">
                    <div class="item-card service-media-card">
                        <div>
                            <h3 class="service-items-title">Second section image</h3>
                            <p class="service-items-copy">Image shown next to the services and capabilities list.</p>
                        </div>
                        @if (!empty($about['section_two_image']['image_url']))
                            <img class="image-preview" src="{{ $about['section_two_image']['image_url'] }}" alt="About section two image">
                        @endif
                        <input type="hidden" name="section_two_existing_image" value="{{ $about['section_two_image']['image_url'] ?? '' }}">
                        <input type="hidden" name="section_two_existing_image_key" value="{{ $about['section_two_image']['image_key'] ?? '' }}">
                        <label>
                            Replace image
                            <input type="file" name="section_two_image" accept="image/*">
                        </label>
                        <label style="grid-template-columns: auto 1fr; align-items: center;">
                            <input type="checkbox" name="section_two_remove_image" value="1" style="width: auto;">
                            Remove current image
                        </label>
                    </div>

                    <label>
                        Closing text
                        <textarea name="closing_text">{{ old('closing_text', $about['closing_text'] ?? '') }}</textarea>
                    </label>
                </div>

                <div><button type="submit">Save About Us</button></div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="services" id="tab-panel-services" role="tabpanel" hidden>
            <h2 class="section-title">Services</h2>
            <p class="section-copy">Each section maps to a fixed service block on the frontend. Slugs and titles are locked, but you can edit the description, images, and service items.</p>
            <form method="post" action="{{ route('admin.content.update', 'services') }}" enctype="multipart/form-data" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="services" data-redirect-tab>
                <input type="hidden" name="redirect_service_tab" value="{{ $services[0]['slug'] ?? '' }}" data-redirect-service-tab>
                <div class="service-tab-layout">
                    <aside class="card service-tab-rail" aria-label="Service categories" role="tablist">
                        @foreach ($services as $sectionIndex => $service)
                            @php
                                $serviceTabKey = $service['slug'] ?? "service-{$sectionIndex}";
                                $serviceTitle = $service['title'] ?? 'Service';
                                $serviceItemsCount = count($service['items'] ?? []);
                            @endphp
                            <button
                                type="button"
                                class="service-tab-button {{ $sectionIndex === 0 ? 'is-active' : '' }}"
                                data-service-tab-button="{{ $serviceTabKey }}"
                                role="tab"
                                aria-selected="{{ $sectionIndex === 0 ? 'true' : 'false' }}"
                                aria-controls="service-tab-panel-{{ $serviceTabKey }}"
                            >
                                <strong>{{ $serviceTitle }}</strong>
                                <span>{{ $serviceItemsCount }} item{{ $serviceItemsCount === 1 ? '' : 's' }}</span>
                            </button>
                        @endforeach
                    </aside>

                    <div class="stack" id="services-root">
                    @foreach ($services as $sectionIndex => $service)
                        @php
                            $serviceTabKey = $service['slug'] ?? "service-{$sectionIndex}";
                        @endphp
                        <div
                            class="item-card service-section service-tab-panel {{ $sectionIndex === 0 ? 'is-active' : '' }}"
                            data-service-section
                            data-service-tab-panel="{{ $serviceTabKey }}"
                            id="service-tab-panel-{{ $serviceTabKey }}"
                            role="tabpanel"
                            @if ($sectionIndex !== 0) hidden @endif
                        >
                            <div class="service-editor">
                                <input type="hidden" name="sections[{{ $sectionIndex }}][slug]" value="{{ $service['slug'] ?? '' }}">
                                <input type="hidden" name="sections[{{ $sectionIndex }}][title]" value="{{ $service['title'] ?? '' }}">

                                <div class="service-meta">
                                    <div class="service-chip">
                                        <strong>Title</strong>
                                        <span>{{ $service['title'] ?? 'Service' }}</span>
                                    </div>
                                    <div class="service-chip">
                                        <strong>Slug</strong>
                                        <span>{{ $service['slug'] ?? 'service' }}</span>
                                    </div>
                                    <div class="service-chip">
                                        <strong>Items</strong>
                                        <span>{{ count($service['items'] ?? []) }}</span>
                                    </div>
                                </div>

                                <div class="service-overview">
                                    <label>
                                        Description
                                        <textarea name="sections[{{ $sectionIndex }}][description]" placeholder="Write the section overview shown on the public services page.">{{ $service['description'] ?? '' }}</textarea>
                                    </label>

                                    <div class="item-card service-media-card">
                                        <div>
                                            <h3 class="service-items-title">Section image</h3>
                                            <p class="service-items-copy">Upload the hero image used for this service category.</p>
                                        </div>
                                        @if (!empty($service['image_url']))
                                            <img class="image-preview" src="{{ $service['image_url'] }}" alt="{{ $service['title'] ?? 'Service' }}">
                                        @endif
                                        <input type="hidden" name="sections[{{ $sectionIndex }}][existing_image]" value="{{ $service['image_url'] ?? '' }}">
                                        <input type="hidden" name="sections[{{ $sectionIndex }}][existing_image_key]" value="{{ $service['image_key'] ?? '' }}">
                                        <label>
                                            Replace image
                                            <input type="file" name="sections[{{ $sectionIndex }}][image]" accept="image/*">
                                        </label>
                                        <label style="grid-template-columns: auto 1fr; align-items: center;">
                                            <input type="checkbox" name="sections[{{ $sectionIndex }}][remove_image]" value="1" style="width: auto;">
                                            Remove current image
                                        </label>
                                    </div>
                                </div>

                                <div class="service-items-shell">
                                    <div class="service-items-header">
                                        <div>
                                            <h3 class="service-items-title">Service items</h3>
                                            <p class="service-items-copy">Edit the offers displayed inside this category.</p>
                                        </div>
                                        <button type="button" class="button-secondary" data-add-service-item>Add service item</button>
                                    </div>

                                    <div class="stack" data-service-items>
                                        @foreach (($service['items'] ?? []) as $itemIndex => $item)
                                            <div class="item-card service-item-card" data-service-item>
                                                <div class="service-item-header">
                                                    <div>
                                                        <h4 class="service-item-heading">Item {{ $itemIndex + 1 }}</h4>
                                                        <p class="service-item-subtitle">Title, price, description, and optional image.</p>
                                                    </div>
                                                    <button type="button" class="button-danger" data-remove-item>Remove item</button>
                                                </div>
                                                <div class="grid-2">
                                                    <label>
                                                        Item title
                                                        <input type="text" name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][title]" value="{{ $item['title'] ?? '' }}" placeholder="Example: Fullbody PPF">
                                                    </label>
                                                    <label>
                                                        Price
                                                        <input type="text" name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][price]" value="{{ $item['price'] ?? '' }}" placeholder="e.g. 250 EUR">
                                                    </label>
                                                </div>
                                                <label>
                                                    Item description
                                                    <textarea name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][description]" placeholder="Short explanation shown under the item title.">{{ $item['description'] ?? '' }}</textarea>
                                                </label>
                                                <div class="item-card service-media-card">
                                                    @if (!empty($item['image_url']))
                                                        <img class="image-preview" src="{{ $item['image_url'] }}" alt="{{ $item['title'] ?? 'Item' }}">
                                                    @endif
                                                    <input type="hidden" name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][existing_image]" value="{{ $item['image_url'] ?? '' }}">
                                                    <input type="hidden" name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][existing_image_key]" value="{{ $item['image_key'] ?? '' }}">
                                                    <label>
                                                        Item image
                                                        <input type="file" name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][image]" accept="image/*">
                                                    </label>
                                                    <label style="grid-template-columns: auto 1fr; align-items: center;">
                                                        <input type="checkbox" name="sections[{{ $sectionIndex }}][items][{{ $itemIndex }}][remove_image]" value="1" style="width: auto;">
                                                        Remove current image
                                                    </label>
                                                </div>
                                            </div>
                                        @endforeach
                                    </div>
                                </div>

                                <div class="service-savebar">
                                    <button type="submit">Save services</button>
                                </div>
                            </div>
                        </div>
                    @endforeach
                    </div>
                </div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="portfolio" id="tab-panel-portfolio" role="tabpanel" hidden>
            <h2 class="section-title">Portfolio gallery</h2>
            <form method="post" action="{{ route('admin.content.update', 'portfolio') }}" enctype="multipart/form-data" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="portfolio" data-redirect-tab>
                @if ($portfolioImages)
                    <div class="preview-grid">
                        @foreach ($portfolioImages as $image)
                            <div class="item-card" data-portfolio-image-card>
                                <img src="{{ $image['image_url'] }}" alt="Portfolio image">
                                <input type="hidden" name="existing_images[]" value="{{ $image['image_url'] }}">
                                <div class="item-actions" style="justify-content: flex-start;">
                                    <button
                                        type="button"
                                        class="button-danger"
                                        data-remove-portfolio-image
                                        data-image-url="{{ $image['image_url'] }}"
                                    >
                                        Remove image
                                    </button>
                                </div>
                            </div>
                        @endforeach
                    </div>
                @endif
                <label>
                    Upload new portfolio images
                    <input type="file" name="new_images[]" accept="image/*" multiple>
                </label>
                <div><button type="submit">Save portfolio</button></div>
            </form>
        </section>

        <section class="section-block tab-panel" data-tab-panel="ai_colors" id="tab-panel-ai_colors" role="tabpanel" hidden>
            <h2 class="section-title">AI colors</h2>
            <form method="post" action="{{ route('admin.content.update', 'ai_colors') }}" class="grid">
                @csrf
                <input type="hidden" name="redirect_tab" value="ai_colors" data-redirect-tab>
                <div class="stack" data-repeat-root="colors">
                    @foreach ($colors as $index => $color)
                        @php
                            $variantMode = ($color['variant_mode'] ?? null) === 'light_dark' || (! empty($color['light_hex']) && ! empty($color['dark_hex']))
                                ? 'light_dark'
                                : 'single';
                            $singleHex = strtoupper($color['hex'] ?? $color['light_hex'] ?? '#FFFFFF');
                            $lightHex = strtoupper($color['light_hex'] ?? $color['hex'] ?? '#FFFFFF');
                            $darkHex = strtoupper($color['dark_hex'] ?? $color['hex'] ?? '#111111');
                        @endphp
                        <div class="item-card" data-repeat-item>
                            <div class="grid-2">
                                <label>
                                    Name
                                    <input type="text" name="colors[{{ $index }}][name]" value="{{ $color['name'] ?? '' }}">
                                </label>
                                <label>
                                    Mode
                                    <select name="colors[{{ $index }}][variant_mode]" data-color-mode-select>
                                        <option value="single" @selected($variantMode === 'single')>Single color</option>
                                        <option value="light_dark" @selected($variantMode === 'light_dark')>Light + dark</option>
                                    </select>
                                </label>
                            </div>
                            <div class="color-mode-fields" data-color-fields="single" @if ($variantMode !== 'single') hidden @endif>
                                <label>
                                    Color
                                    <div class="color-field">
                                        <input
                                            type="color"
                                            class="color-picker-input"
                                            name="colors[{{ $index }}][hex]"
                                            value="{{ $singleHex }}"
                                        >
                                        <span class="color-hex-hint">{{ $singleHex }}</span>
                                    </div>
                                </label>
                            </div>
                            <div class="grid-2 color-mode-fields" data-color-fields="light_dark" @if ($variantMode !== 'light_dark') hidden @endif>
                                <label>
                                    Light color
                                    <div class="color-field">
                                        <input
                                            type="color"
                                            class="color-picker-input"
                                            name="colors[{{ $index }}][light_hex]"
                                            value="{{ $lightHex }}"
                                        >
                                        <span class="color-hex-hint">{{ $lightHex }}</span>
                                    </div>
                                </label>
                                <label>
                                    Dark color
                                    <div class="color-field">
                                        <input
                                            type="color"
                                            class="color-picker-input"
                                            name="colors[{{ $index }}][dark_hex]"
                                            value="{{ $darkHex }}"
                                        >
                                        <span class="color-hex-hint">{{ $darkHex }}</span>
                                    </div>
                                </label>
                            </div>
                            <div class="item-actions">
                                <button type="button" class="button-danger" data-remove-item>Remove</button>
                            </div>
                        </div>
                    @endforeach
                </div>
                <div class="item-actions" style="justify-content: flex-start;">
                    <button type="button" class="button-secondary" data-add-color>Add color</button>
                    <button type="submit">Save AI colors</button>
                </div>
            </form>
        </section>
        </div>
    </div>

    <template id="social-template">
        <div class="item-card" data-repeat-item>
            <div class="grid-2">
                <label>
                    Platform
                    <input type="text" data-name="platform">
                </label>
                <label>
                    URL
                    <input type="url" data-name="url">
                </label>
            </div>
            <div class="item-actions">
                <button type="button" class="button-danger" data-remove-item>Remove</button>
            </div>
        </div>
    </template>

    <template id="color-template">
        <div class="item-card" data-repeat-item>
            <div class="grid-2">
                <label>
                    Name
                    <input type="text" data-name="name">
                </label>
                <label>
                    Mode
                    <select data-name="variant_mode" data-color-mode-select>
                        <option value="single" selected>Single color</option>
                        <option value="light_dark">Light + dark</option>
                    </select>
                </label>
            </div>
            <div class="color-mode-fields" data-color-fields="single">
                <label>
                    Color
                    <div class="color-field">
                        <input type="color" class="color-picker-input" data-name="hex" value="#ffffff">
                        <span class="color-hex-hint">#FFFFFF</span>
                    </div>
                </label>
            </div>
            <div class="grid-2 color-mode-fields" data-color-fields="light_dark" hidden>
                <label>
                    Light color
                    <div class="color-field">
                        <input type="color" class="color-picker-input" data-name="light_hex" value="#ffffff">
                        <span class="color-hex-hint">#FFFFFF</span>
                    </div>
                </label>
                <label>
                    Dark color
                    <div class="color-field">
                        <input type="color" class="color-picker-input" data-name="dark_hex" value="#111111">
                        <span class="color-hex-hint">#111111</span>
                    </div>
                </label>
            </div>
            <div class="item-actions">
                <button type="button" class="button-danger" data-remove-item>Remove</button>
            </div>
        </div>
    </template>

    <template id="service-item-template">
        <div class="item-card service-item-card" data-service-item>
            <div class="service-item-header">
                <div>
                    <h4 class="service-item-heading" data-service-item-heading>New item</h4>
                    <p class="service-item-subtitle">Title, price, description, and optional image.</p>
                </div>
                <button type="button" class="button-danger" data-remove-item>Remove item</button>
            </div>
            <div class="grid-2">
                <label>
                    Item title
                    <input type="text" data-name="title" placeholder="Example: Fullbody PPF">
                </label>
                <label>
                    Price
                    <input type="text" data-name="price" placeholder="e.g. 250 EUR">
                </label>
            </div>
            <label>
                Item description
                <textarea data-name="description" placeholder="Short explanation shown under the item title."></textarea>
            </label>
            <div class="item-card service-media-card">
                <input type="hidden" data-name="existing_image" value="">
                <input type="hidden" data-name="existing_image_key" value="">
                <label>
                    Item image
                    <input type="file" accept="image/*" data-name="image">
                </label>
                <label style="grid-template-columns: auto 1fr; align-items: center;">
                    <input type="checkbox" value="1" style="width: auto;" data-name="remove_image">
                    Remove current image
                </label>
            </div>
        </div>
    </template>
@endsection

@section('scripts')
    <script>
        const bindRemoveButtons = (root = document) => {
            root.querySelectorAll('[data-remove-item]').forEach((button) => {
                if (button.dataset.bound === '1') {
                    return;
                }

                button.dataset.bound = '1';
                button.addEventListener('click', () => {
                    const card = button.closest('[data-repeat-item], [data-service-item], [data-service-section]');
                    if (card) {
                        card.remove();
                    }
                });
            });
        };

        const setIndexedNames = (item, index, prefix) => {
            item.querySelectorAll('[data-name]').forEach((field) => {
                field.name = `${prefix}[${index}][${field.dataset.name}]`;
            });
        };

        const addSimpleRepeaterItem = (templateId, rootSelector, prefix) => {
            const root = document.querySelector(rootSelector);
            const template = document.getElementById(templateId);
            const clone = template.content.firstElementChild.cloneNode(true);
            const index = root.querySelectorAll('[data-repeat-item]').length;
            setIndexedNames(clone, index, prefix);
            bindColorMode(clone);
            bindColorPreview(clone);
            root.appendChild(clone);
            bindRemoveButtons(clone);
        };

        const bindColorPreview = (root = document) => {
            root.querySelectorAll('.color-picker-input').forEach((input) => {
                if (input.dataset.bound === '1') {
                    return;
                }

                input.dataset.bound = '1';

                const updateLabel = () => {
                    const hint = input.closest('.color-field')?.querySelector('.color-hex-hint');
                    if (hint) {
                        hint.textContent = (input.value || '#FFFFFF').toUpperCase();
                    }
                };

                input.addEventListener('input', updateLabel);
                updateLabel();
            });
        };

        const updateColorMode = (select) => {
            const card = select.closest('[data-repeat-item]');
            const mode = select.value === 'light_dark' ? 'light_dark' : 'single';

            card?.querySelectorAll('[data-color-fields]').forEach((group) => {
                const isActive = group.dataset.colorFields === mode;
                group.hidden = !isActive;

                group.querySelectorAll('input').forEach((input) => {
                    input.disabled = !isActive;
                });
            });
        };

        const bindColorMode = (root = document) => {
            root.querySelectorAll('[data-color-mode-select]').forEach((select) => {
                if (select.dataset.bound === '1') {
                    return;
                }

                select.dataset.bound = '1';
                select.addEventListener('change', () => updateColorMode(select));
                updateColorMode(select);
            });
        };

        document.querySelector('[data-add-social]')?.addEventListener('click', () => {
            addSimpleRepeaterItem('social-template', '[data-repeat-root="socials"]', 'items');
        });

        document.querySelector('[data-add-color]')?.addEventListener('click', () => {
            addSimpleRepeaterItem('color-template', '[data-repeat-root="colors"]', 'colors');
        });

        const bindPortfolioRemoveButtons = (root = document) => {
            root.querySelectorAll('[data-remove-portfolio-image]').forEach((button) => {
                if (button.dataset.bound === '1') {
                    return;
                }

                button.dataset.bound = '1';
                button.addEventListener('click', () => {
                    const card = button.closest('[data-portfolio-image-card]');
                    const form = button.closest('form');
                    const imageUrl = button.dataset.imageUrl;

                    if (! card || ! form || ! imageUrl) {
                        return;
                    }

                    const removeInput = document.createElement('input');
                    removeInput.type = 'hidden';
                    removeInput.name = 'remove_images[]';
                    removeInput.value = imageUrl;
                    form.appendChild(removeInput);

                    card.remove();
                });
            });
        };

        const getCurrentTab = () => document.querySelector('[data-tab-button].is-active')?.dataset.tabButton || 'banners';
        const getCurrentServiceTab = () => document.querySelector('[data-service-tab-button].is-active')?.dataset.serviceTabButton || '';

        const syncRedirectState = (tabKey = getCurrentTab(), serviceTab = getCurrentServiceTab()) => {
            document.querySelectorAll('[data-redirect-tab]').forEach((input) => {
                input.value = tabKey || '';
            });

            document.querySelectorAll('[data-redirect-service-tab]').forEach((input) => {
                input.value = serviceTab || '';
            });
        };

        const writeUrlState = (tabKey = getCurrentTab(), serviceTab = getCurrentServiceTab()) => {
            const url = new URL(window.location.href);

            if (tabKey === 'services' && serviceTab) {
                url.searchParams.set('service_tab', serviceTab);
            } else {
                url.searchParams.delete('service_tab');
            }

            url.hash = tabKey ? `#${tabKey}` : '';
            window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
        };

        const activateServiceTab = (tabKey, options = {}) => {
            const buttons = document.querySelectorAll('[data-service-tab-button]');
            const panels = document.querySelectorAll('[data-service-tab-panel]');
            const targetTab = tabKey || buttons[0]?.dataset.serviceTabButton || '';

            buttons.forEach((button) => {
                const isActive = button.dataset.serviceTabButton === targetTab;
                button.classList.toggle('is-active', isActive);
                button.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            panels.forEach((panel) => {
                const isActive = panel.dataset.serviceTabPanel === targetTab;
                panel.classList.toggle('is-active', isActive);
                panel.hidden = !isActive;
            });

            syncRedirectState(getCurrentTab(), targetTab);

            if (! options.skipHistory && getCurrentTab() === 'services') {
                writeUrlState(getCurrentTab(), targetTab);
            }
        };

        const activateTab = (tabKey, options = {}) => {
            const buttons = document.querySelectorAll('[data-tab-button]');
            const panels = document.querySelectorAll('[data-tab-panel]');
            const targetTab = tabKey || buttons[0]?.dataset.tabButton || 'banners';

            buttons.forEach((button) => {
                const isActive = button.dataset.tabButton === targetTab;
                button.classList.toggle('is-active', isActive);
                button.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            panels.forEach((panel) => {
                const isActive = panel.dataset.tabPanel === targetTab;
                panel.classList.toggle('is-active', isActive);
                panel.hidden = !isActive;
            });

            syncRedirectState(targetTab, getCurrentServiceTab());

            if (! options.skipHistory) {
                writeUrlState(targetTab, getCurrentServiceTab());
            }
        };

        document.querySelectorAll('[data-tab-button]').forEach((button) => {
            button.addEventListener('click', () => activateTab(button.dataset.tabButton));
        });

        document.querySelectorAll('[data-service-tab-button]').forEach((button) => {
            button.addEventListener('click', () => activateServiceTab(button.dataset.serviceTabButton));
        });

        bindColorPreview();
        bindColorMode();

        const assignServiceSectionNames = (section, sectionIndex) => {
            section.querySelectorAll(':scope [data-name]').forEach((field) => {
                if (field.closest('[data-service-item]')) {
                    return;
                }

                field.name = `sections[${sectionIndex}][${field.dataset.name}]`;
            });

            section.querySelectorAll('[data-service-item]').forEach((item, itemIndex) => {
                item.querySelectorAll('[data-name]').forEach((field) => {
                    field.name = `sections[${sectionIndex}][items][${itemIndex}][${field.dataset.name}]`;
                });
            });
        };

        const refreshServiceNames = () => {
            document.querySelectorAll('[data-service-section]').forEach((section, sectionIndex) => {
                assignServiceSectionNames(section, sectionIndex);
            });

            document.querySelectorAll('[data-service-section]').forEach((section) => {
                section.querySelectorAll('[data-service-item]').forEach((item, itemIndex) => {
                    const heading = item.querySelector('[data-service-item-heading]');
                    if (heading) {
                        heading.textContent = `Item ${itemIndex + 1}`;
                    }
                });
            });
        };

        const createServiceItem = () => {
            const template = document.getElementById('service-item-template');
            const clone = template.content.firstElementChild.cloneNode(true);
            bindRemoveButtons(clone);
            return clone;
        };

        document.querySelectorAll('[data-add-service-item]').forEach((button) => {
            if (button.dataset.bound === '1') {
                return;
            }

            button.dataset.bound = '1';
            button.addEventListener('click', () => {
                const section = button.closest('[data-service-section]');
                section.querySelector('[data-service-items]').appendChild(createServiceItem());
                refreshServiceNames();
            });
        });

        bindRemoveButtons();
        bindPortfolioRemoveButtons();
        refreshServiceNames();
        const initialUrl = new URL(window.location.href);
        const initialServiceTab = initialUrl.searchParams.get('service_tab') || document.querySelector('[data-service-tab-button]')?.dataset.serviceTabButton;
        activateServiceTab(initialServiceTab, {skipHistory: true});
        activateTab(window.location.hash.replace('#', '') || 'banners', {skipHistory: true});
        syncRedirectState(getCurrentTab(), getCurrentServiceTab());
    </script>
@endsection
