<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $cartCount = 0;
        if ($request->user()) {
            $cartCount = (int) (\App\Models\Cart::where('user_id', $request->user()->id)->first()?->items()->sum('quantity') ?? 0);
        } else {
            $sessionId = $request->session()->getId();
            $cartCount = (int) (\App\Models\Cart::where('session_id', $sessionId)->first()?->items()->sum('quantity') ?? 0);
        }

        \Illuminate\Support\Facades\Log::info('Cart Debug', [
            'user_id' => $request->user()?->id,
            'session_id' => $request->session()->getId(),
            'cart_count' => $cartCount
        ]);

        try {
            $wishlistCount = 0;
            if ($request->user()) {
                $wishlistCount = (int) \App\Models\Wishlist::where('user_id', $request->user()->id)->count();
            }

            return [
                ...parent::share($request),
                'auth' => [
                    'user' => $request->user(),
                ],
                'cart_count' => $cartCount,
                'wishlist_count' => $wishlistCount,
                'site_settings' => \App\Models\SiteSetting::current(),
                'payment_methods' => \App\Models\PaymentMethod::where('is_active', true)->get(),
                'flash' => [
                    'success' => fn() => $request->session()->get('success'),
                    'error' => fn() => $request->session()->get('error'),
                ],
            ];
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Inertia Share Error: ' . $e->getMessage());
            throw $e;
        }
    }
}
