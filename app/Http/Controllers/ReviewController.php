<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Product;
use App\Models\Order;
use Illuminate\Http\Request;

class ReviewController extends Controller
{

    /**
     * Store a new review
     */
    public function store(Request $request, Product $product)
    {
        $user = auth()->user();

        // Check if user already reviewed this product
        $existingReview = Review::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existingReview) {
            return response()->json([
                'success' => false,
                'message' => 'Anda sudah memberikan ulasan untuk produk ini'
            ], 422);
        }

        // Check if user has purchased this product (verified purchase)
        $verifiedOrder = Order::where('user_id', $user->id)
            ->where('status', 'completed')
            ->whereHas('items', function ($query) use ($product) {
                $query->where('product_id', $product->id);
            })
            ->first();

        if (!$verifiedOrder) {
            return response()->json([
                'success' => false,
                'message' => 'Anda harus membeli produk ini terlebih dahulu sebelum memberikan ulasan'
            ], 422);
        }

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $review = Review::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'order_id' => $verifiedOrder->id,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'is_verified_purchase' => true,
        ]);

        $review->load('user');

        return response()->json([
            'success' => true,
            'message' => 'Ulasan berhasil ditambahkan',
            'review' => $review,
        ]);
    }

    /**
     * Update a review
     */
    public function update(Request $request, Review $review)
    {
        // Check ownership
        if ($review->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $review->update([
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Ulasan berhasil diupdate',
            'review' => $review->fresh()->load('user'),
        ]);
    }

    /**
     * Delete a review
     */
    public function destroy(Review $review)
    {
        // Check ownership
        if ($review->user_id !== auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $review->delete();

        return response()->json([
            'success' => true,
            'message' => 'Ulasan berhasil dihapus',
        ]);
    }
}
