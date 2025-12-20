<?php

namespace App\Http\Controllers;

use App\Models\Page;
use Inertia\Inertia;

class PageController extends Controller
{
    public function show(string $slug)
    {
        $page = Page::findBySlug($slug);

        if (!$page) {
            abort(404);
        }

        return Inertia::render('Public/Page/Show', [
            'page' => $page,
        ]);
    }
}
