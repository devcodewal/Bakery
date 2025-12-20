<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::query()->where('is_active', true);

        if ($request->filled('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $products = $query->with('category')->paginate(12)->withQueryString();
        $categories = \App\Models\Category::all();

        // Get wishlisted product IDs for current user
        $wishlistedIds = [];
        if (auth()->check()) {
            $wishlistedIds = auth()->user()->wishlists()->pluck('product_id')->toArray();
        }

        return Inertia::render('Public/Products/Index', [
            'products' => $products,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category']),
            'wishlistedIds' => $wishlistedIds,
        ]);
    }

    public function show(Product $product)
    {
        if (!$product->is_active) {
            abort(404);
        }

        // Get 12 random products excluding current product (6x2 grid)
        $relatedProducts = Product::where('is_active', true)
            ->where('id', '!=', $product->id)
            ->inRandomOrder()
            ->limit(12)
            ->get();

        // Load reviews with user
        $reviews = $product->reviews()
            ->with('user')
            ->latest()
            ->get();

        // Check if current user has wishlisted this product
        $isWishlisted = false;
        $canReview = false;
        $userReview = null;

        if (auth()->check()) {
            $user = auth()->user();

            $isWishlisted = $user->wishlists()
                ->where('product_id', $product->id)
                ->exists();

            // Check if user already reviewed
            $userReview = $reviews->where('user_id', $user->id)->first();

            // Check if user can review (has completed order with this product)
            if (!$userReview) {
                $canReview = \App\Models\Order::where('user_id', $user->id)
                    ->where('status', 'completed')
                    ->whereHas('items', function ($query) use ($product) {
                        $query->where('product_id', $product->id);
                    })
                    ->exists();
            }
        }

        return Inertia::render('Public/Products/Show', [
            'product' => $product->load('category'),
            'relatedProducts' => $relatedProducts,
            'reviews' => $reviews,
            'isWishlisted' => $isWishlisted,
            'canReview' => $canReview,
            'userReview' => $userReview,
        ]);
    }
}
