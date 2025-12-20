<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <!-- Favicon -->
    @php
        $siteLogo = \App\Models\SiteSetting::first()?->logo;
    @endphp
    @if($siteLogo)
        <link rel="icon" type="image/png" href="{{ asset('storage/' . $siteLogo) }}">
        <link rel="apple-touch-icon" href="{{ asset('storage/' . $siteLogo) }}">
    @else
        <link rel="icon" type="image/png" href="{{ asset('images/logo.png') }}">
    @endif

    <!-- Meta Tags -->
    <meta name="description"
        content="{{ \App\Models\SiteSetting::first()?->site_description ?? 'Nusantara Bread Atelier - Roti Artisan Berkualitas Premium' }}">
    <meta name="author" content="{{ \App\Models\SiteSetting::first()?->site_name ?? 'Nusantara Bread Atelier' }}">

    <!-- Scripts -->
    @routes
    @viteReactRefresh
    @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
    @inertiaHead
</head>

<body class="font-sans antialiased">
    @inertia
</body>

</html>