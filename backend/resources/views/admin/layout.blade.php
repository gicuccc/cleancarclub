<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $title ?? 'Admin' }} | Clean Car Club</title>
    <style>
        :root {
            color-scheme: dark;
            --bg: #0b1116;
            --panel: #111a22;
            --panel-2: #18232d;
            --line: #263746;
            --text: #f3f7fb;
            --muted: #9bb0c3;
            --accent: #d4ff3f;
            --danger: #ff7272;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background:
                radial-gradient(circle at top left, rgba(212, 255, 63, 0.08), transparent 32%),
                linear-gradient(180deg, #0a0f14 0%, var(--bg) 100%);
            color: var(--text);
        }
        a { color: inherit; text-decoration: none; }
        .shell { width: min(1200px, calc(100vw - 32px)); margin: 0 auto; padding: 24px 0 56px; }
        .topbar, .card, .section-block {
            background: rgba(17, 26, 34, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 20px;
            backdrop-filter: blur(18px);
        }
        .topbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
            padding: 18px 20px;
            margin-bottom: 20px;
        }
        .card, .section-block { padding: 20px; }
        .grid { display: grid; gap: 16px; }
        .grid-2 { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }
        label { display: grid; gap: 8px; font-size: 14px; color: var(--muted); }
        input, textarea, select {
            width: 100%;
            border-radius: 14px;
            border: 1px solid var(--line);
            background: #0d151c;
            color: var(--text);
            padding: 12px 14px;
            font: inherit;
        }
        textarea { min-height: 110px; resize: vertical; }
        button, .button {
            border: 0;
            border-radius: 14px;
            background: var(--accent);
            color: #0b1116;
            padding: 12px 18px;
            font-weight: 700;
            cursor: pointer;
        }
        .button-secondary {
            background: transparent;
            color: var(--text);
            border: 1px solid var(--line);
        }
        .button-danger {
            background: transparent;
            color: var(--danger);
            border: 1px solid rgba(255, 114, 114, 0.35);
        }
        .hint { color: var(--muted); font-size: 13px; }
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            border-radius: 999px;
            padding: 8px 12px;
            background: rgba(212, 255, 63, 0.12);
            color: var(--accent);
            font-size: 13px;
            font-weight: 700;
        }
        .section-title { font-size: 22px; margin: 0 0 6px; }
        .section-copy { margin: 0 0 18px; color: var(--muted); }
        .stack { display: grid; gap: 12px; }
        .item-card {
            border: 1px solid var(--line);
            border-radius: 18px;
            padding: 16px;
            background: rgba(8, 13, 18, 0.65);
        }
        .item-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 12px;
        }
        .preview-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
            gap: 14px;
        }
        .preview-grid img, .image-preview {
            width: 100%;
            aspect-ratio: 4 / 3;
            object-fit: cover;
            border-radius: 14px;
            border: 1px solid var(--line);
            background: #071015;
        }
        .alert {
            padding: 14px 16px;
            border-radius: 14px;
            margin-bottom: 16px;
        }
        .alert-success {
            background: rgba(53, 180, 106, 0.14);
            border: 1px solid rgba(53, 180, 106, 0.32);
            color: #9af5bf;
        }
        .alert-error {
            background: rgba(255, 114, 114, 0.14);
            border: 1px solid rgba(255, 114, 114, 0.3);
            color: #ffc4c4;
        }
    </style>
</head>
<body>
<div class="shell">
    @yield('content')
</div>
@yield('scripts')
</body>
</html>
