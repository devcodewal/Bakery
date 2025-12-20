<?php

namespace App\Http\Controllers;

use App\Models\Wishlist;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WishlistController extends Controller
{

    public function index()
    {
        $wishlists = auth()->user()->wishlists()
            ->with(['product.category', 'product.reviews'])
            ->latest()
            ->get();

        return Inertia::render('Public/Wishlist/Index', [
            'wishlists' => $wishlists,
        ]);
    }

    /**
     * Toggle wishlist (add/remove)
     */
    public function toggle(Product $product)
    {
        $user = auth()->user();
        $wishlist = Wishlist::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->first();

        if ($wishlist) {
            $wishlist->delete();
        } else {
            Wishlist::create([
                'user_id' => $user->id,
                'product_id' => $product->id,
            ]);
        }

        return back();
    }

    /**
     * Remove from wishlist
     */
    public function destroy(Product $product)
    {
        Wishlist::where('user_id', auth()->id())
            ->where('product_id', $product->id)
            ->delete();

        return back();
    }
}
