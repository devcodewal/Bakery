<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;
use Inertia\Inertia;


Route::get('/', function () {
    // Produk Terbaru - get 4 products from each category to ensure variety
    $categories = \App\Models\Category::all();
    $latestProducts = collect();

    foreach ($categories as $category) {
        $products = \App\Models\Product::where('is_active', true)
            ->where('category_id', $category->id)
            ->latest()
            ->take(4)
            ->with('category')
            ->get();
        $latestProducts = $latestProducts->merge($products);
    }

    // Shuffle and take 12 to mix categories
    $latestProducts = $latestProducts->shuffle()->take(12);

    // Produk Terlaris - sorted by total quantity sold from completed orders
    $bestSellerProducts = \App\Models\Product::where('is_active', true)
        ->select('products.*')
        ->selectRaw('COALESCE((
            SELECT SUM(oi.quantity) 
            FROM order_items oi 
            JOIN orders o ON o.id = oi.order_id 
            WHERE oi.product_id = products.id 
            AND o.status IN ("processing", "shipped", "completed")
        ), 0) as total_sold')
        ->orderByDesc('total_sold')
        ->having('total_sold', '>', 0)
        ->take(6)
        ->with('category')
        ->get();

    $categories = \App\Models\Category::take(8)->get();

    // Get wishlisted product IDs for current user
    $wishlistedIds = [];
    if (auth()->check()) {
        $wishlistedIds = auth()->user()->wishlists()->pluck('product_id')->toArray();
    }

    // Get active banners
    $banners = \App\Models\Banner::active()
        ->orderBy('order', 'asc')
        ->orderBy('created_at', 'desc')
        ->get();

    return Inertia::render('Public/Home', [
        'latestProducts' => $latestProducts,
        'bestSellerProducts' => $bestSellerProducts,
        'categories' => $categories,
        'wishlistedIds' => $wishlistedIds,
        'banners' => $banners,
    ]);
})->name('home');

// Public Product Routes (Indonesian)
Route::get('/produk', [ProductController::class, 'index'])->name('products.index');
Route::get('/produk/{product:slug}', [ProductController::class, 'show'])->name('products.show');

// Cart Routes (Indonesian)
Route::get('/keranjang', [App\Http\Controllers\CartController::class, 'index'])->name('cart.index');
Route::post('/keranjang/tambah', [App\Http\Controllers\CartController::class, 'store'])->name('cart.store');
Route::post('/keranjang/{id}/update', [App\Http\Controllers\CartController::class, 'update'])->name('cart.update');
Route::post('/keranjang/{id}/hapus', [App\Http\Controllers\CartController::class, 'destroy'])->name('cart.destroy');
Route::post('/keranjang/beli', [App\Http\Controllers\CartController::class, 'buyNow'])->name('cart.buynow')->middleware('auth');

// Wishlist Routes (Indonesian)
Route::middleware(['auth'])->group(function () {
    Route::get('/favorit', [App\Http\Controllers\WishlistController::class, 'index'])->name('wishlist.index');
    Route::post('/favorit/{product}/toggle', [App\Http\Controllers\WishlistController::class, 'toggle'])->name('wishlist.toggle');
    Route::post('/favorit/{product}/hapus', [App\Http\Controllers\WishlistController::class, 'destroy'])->name('wishlist.destroy');
});

// Checkout Routes (Indonesian)
Route::get('/bayar', [App\Http\Controllers\CheckoutController::class, 'index'])->name('checkout.index')->middleware('auth');
Route::post('/bayar', [App\Http\Controllers\CheckoutController::class, 'store'])->name('checkout.store')->middleware('auth');
Route::post('/bayar/alamat', [App\Http\Controllers\CheckoutController::class, 'storeAddress'])->name('checkout.address.store')->middleware('auth');
Route::get('/bayar/pembayaran/{order}', [App\Http\Controllers\CheckoutController::class, 'payment'])->name('checkout.payment')->middleware('auth');
Route::post('/bayar/pembayaran/{order}/cek', [App\Http\Controllers\CheckoutController::class, 'checkPaymentStatus'])->name('checkout.payment.check')->middleware('auth');
Route::post('/payment/midtrans-callback', [App\Http\Controllers\MidtransCallbackController::class, 'handle']);
Route::get('/payment/midtrans-finish', [App\Http\Controllers\MidtransCallbackController::class, 'finish'])->name('payment.midtrans.finish');

Route::get('/bayar/wilayah', [App\Http\Controllers\CheckoutController::class, 'searchArea'])->name('checkout.areas')->middleware('auth');
Route::post('/bayar/ongkir', [App\Http\Controllers\CheckoutController::class, 'checkShipping'])->name('checkout.shipping')->middleware('auth');
Route::post('/bayar/promo', [App\Http\Controllers\PromoController::class, 'validate'])->name('checkout.promo')->middleware('auth');

// Order Routes (Indonesian)
Route::get('/pesanan', [App\Http\Controllers\OrderController::class, 'index'])->name('orders.index')->middleware('auth');
Route::get('/pesanan/{order}', [App\Http\Controllers\OrderController::class, 'show'])->name('orders.show')->middleware('auth');
Route::post('/pesanan/{order}/selesai', [App\Http\Controllers\OrderController::class, 'complete'])->name('orders.complete')->middleware('auth');

// Tracking Routes (Indonesian)
Route::get('/lacak', [App\Http\Controllers\TrackingController::class, 'index'])->name('tracking.index');
Route::get('/lacak/api', [App\Http\Controllers\TrackingController::class, 'getTrace'])->name('tracking.api');
Route::post('/lacak', [App\Http\Controllers\TrackingController::class, 'track'])->name('tracking.check');

// Review Routes (Indonesian)
Route::middleware('auth')->group(function () {
    Route::post('/produk/{product:slug}/ulasan', [App\Http\Controllers\ReviewController::class, 'store'])->name('reviews.store');
    Route::post('/ulasan/{review}/update', [App\Http\Controllers\ReviewController::class, 'update'])->name('reviews.update');
    Route::post('/ulasan/{review}/hapus', [App\Http\Controllers\ReviewController::class, 'destroy'])->name('reviews.destroy');
});

use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;

// Guest Routes (Indonesian)
Route::middleware('guest')->group(function () {
    Route::get('daftar', [RegisteredUserController::class, 'create'])
        ->name('register');

    Route::post('daftar', [RegisteredUserController::class, 'store']);

    Route::get('masuk', [AuthenticatedSessionController::class, 'create'])
        ->name('login');

    Route::post('masuk', [AuthenticatedSessionController::class, 'store']);

    Route::get('auth/google', [App\Http\Controllers\Auth\SocialAuthController::class, 'redirectToGoogle'])->name('auth.google');
    Route::get('auth/google/callback', [App\Http\Controllers\Auth\SocialAuthController::class, 'handleGoogleCallback']);

    Route::get('lupa-sandi', [App\Http\Controllers\Auth\ForgotPasswordController::class, 'create'])
        ->name('password.request');

    Route::post('lupa-sandi', [App\Http\Controllers\Auth\ForgotPasswordController::class, 'store'])
        ->name('password.email');

    Route::get('atur-sandi', [App\Http\Controllers\Auth\ResetPasswordController::class, 'create'])
        ->name('password.reset');

    Route::post('atur-sandi', [App\Http\Controllers\Auth\ResetPasswordController::class, 'store'])
        ->name('password.reset.update');
});

// Email Verification Routes (Indonesian)
Route::get('verifikasi-email', [App\Http\Controllers\Auth\VerificationCodeController::class, 'show'])
    ->name('verification.notice');

Route::post('verifikasi-email', [App\Http\Controllers\Auth\VerificationCodeController::class, 'verify'])
    ->name('verification.verify');

Route::post('email/kirim-ulang', [App\Http\Controllers\Auth\VerificationCodeController::class, 'resend'])
    ->name('verification.send');

Route::get('email/kirim-ulang', function () {
    return redirect()->route('verification.notice');
});

// Authenticated Routes (Indonesian)
Route::middleware('auth')->group(function () {

    // Logout Route
    Route::post('/keluar', [App\Http\Controllers\Auth\AuthenticatedSessionController::class, 'destroy'])->name('logout');

    // Profile Routes (Indonesian)
    Route::get('/profil', [App\Http\Controllers\ProfileController::class, 'edit'])->name('profile.edit');
    Route::post('/profil/update', [App\Http\Controllers\ProfileController::class, 'update'])->name('profile.update');

    // Address Routes (Indonesian)
    Route::get('/profil/alamat', [App\Http\Controllers\ProfileController::class, 'address'])->name('profile.address');
    Route::post('/profil/alamat', [App\Http\Controllers\ProfileController::class, 'storeAddress'])->name('profile.address.store');
    Route::post('/profil/alamat/{address}/update', [App\Http\Controllers\ProfileController::class, 'updateAddress'])->name('profile.address.update');
    Route::post('/profil/alamat/{address}/hapus', [App\Http\Controllers\ProfileController::class, 'destroyAddress'])->name('profile.address.destroy');
    Route::post('/profil/alamat/{address}/utama', [App\Http\Controllers\ProfileController::class, 'setPrimaryAddress'])->name('profile.address.primary');

    // Secure Profile Updates (Email/Phone)
    Route::post('/profil/otp', [App\Http\Controllers\ProfileController::class, 'sendOtp'])->name('profile.otp');
    Route::post('/profil/kontak/update', [App\Http\Controllers\ProfileController::class, 'updateContact'])->name('profile.contact.update');

    // Password Route (Indonesian)
    Route::get('/profil/keamanan', [App\Http\Controllers\ProfileController::class, 'password'])->name('profile.password');
    Route::post('/profil/keamanan/otp', [App\Http\Controllers\ProfileController::class, 'sendPasswordOtp'])->name('profile.password.otp');
    Route::post('/akun/perbarui', [App\Http\Controllers\ProfileController::class, 'updatePassword'])->name('password.update');

    Route::post('/profil/hapus', [App\Http\Controllers\ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/admin/ekspor/pesanan', [\App\Http\Controllers\OrderExportController::class, 'export'])->name('export.orders');
    Route::get('/admin/ekspor/pesanan/bulanan', [\App\Http\Controllers\OrderExportController::class, 'exportMonthly'])->name('export.orders.monthly');

    // Chat Routes (Client - Indonesian)
    Route::get('/pesan', [\App\Http\Controllers\ChatController::class, 'index'])->name('chat.index');
    Route::post('/pesan', [\App\Http\Controllers\ChatController::class, 'store'])->name('chat.store');
});

// Admin Routes (Indonesian)
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [\App\Http\Controllers\Admin\DashboardController::class, 'index'])->name('dashboard');
    Route::get('/pesanan', [\App\Http\Controllers\Admin\OrderController::class, 'index'])->name('orders.index');
    Route::post('/pesanan/{order}/update', [\App\Http\Controllers\Admin\OrderController::class, 'update'])->name('orders.update');

    // Categories (Indonesian)
    Route::get('/kategori', [\App\Http\Controllers\Admin\CategoryController::class, 'index'])->name('categories.index');
    Route::post('/kategori', [\App\Http\Controllers\Admin\CategoryController::class, 'store'])->name('categories.store');
    Route::post('/kategori/{category}/update', [\App\Http\Controllers\Admin\CategoryController::class, 'update'])->name('categories.update');
    Route::post('/kategori/{category}/hapus', [\App\Http\Controllers\Admin\CategoryController::class, 'destroy'])->name('categories.destroy');

    // Products (Indonesian)
    Route::get('/produk', [\App\Http\Controllers\Admin\ProductController::class, 'index'])->name('products.index');
    Route::get('/produk/buat', [\App\Http\Controllers\Admin\ProductController::class, 'create'])->name('products.create');
    Route::post('/produk', [\App\Http\Controllers\Admin\ProductController::class, 'store'])->name('products.store');
    Route::get('/produk/{product}', [\App\Http\Controllers\Admin\ProductController::class, 'show'])->name('products.show');
    Route::get('/produk/{product}/edit', [\App\Http\Controllers\Admin\ProductController::class, 'edit'])->name('products.edit');
    Route::post('/produk/{product}/update', [\App\Http\Controllers\Admin\ProductController::class, 'update'])->name('products.update');
    Route::post('/produk/{product}/hapus', [\App\Http\Controllers\Admin\ProductController::class, 'destroy'])->name('products.destroy');

    // Users (Indonesian)
    Route::get('/pengguna', [\App\Http\Controllers\Admin\UserController::class, 'index'])->name('users.index');
    Route::post('/pengguna', [\App\Http\Controllers\Admin\UserController::class, 'store'])->name('users.store');
    Route::post('/pengguna/{user}/update', [\App\Http\Controllers\Admin\UserController::class, 'update'])->name('users.update');
    Route::post('/pengguna/{user}/hapus', [\App\Http\Controllers\Admin\UserController::class, 'destroy'])->name('users.destroy');

    Route::get('/riwayat-stok', [\App\Http\Controllers\Admin\StockHistoryController::class, 'index'])->name('stock-history.index');
    Route::get('/pengaturan', [\App\Http\Controllers\Admin\SettingController::class, 'index'])->name('settings.index');
    Route::post('/pengaturan/update', [\App\Http\Controllers\Admin\SettingController::class, 'update'])->name('settings.update');

    // Chat Routes (Admin - Indonesian)
    Route::get('/pesan', [\App\Http\Controllers\Admin\AdminChatController::class, 'index'])->name('chat.index');
    Route::get('/pesan/{user}/percakapan', [\App\Http\Controllers\Admin\AdminChatController::class, 'getConversations'])->name('chat.conversations');
    Route::get('/pesan/{user}', [\App\Http\Controllers\Admin\AdminChatController::class, 'show'])->name('chat.show');
    Route::post('/pesan/{user}', [\App\Http\Controllers\Admin\AdminChatController::class, 'store'])->name('chat.store');

    Route::get('/laporan', [\App\Http\Controllers\Admin\ReportController::class, 'index'])->name('reports.index');

    // Payment Methods (Indonesian)
    Route::post('/metode-bayar', [\App\Http\Controllers\Admin\PaymentMethodController::class, 'store'])->name('payment-methods.store');
    Route::post('/metode-bayar/{payment_method}/update', [\App\Http\Controllers\Admin\PaymentMethodController::class, 'update'])->name('payment-methods.update');
    Route::post('/metode-bayar/{payment_method}/hapus', [\App\Http\Controllers\Admin\PaymentMethodController::class, 'destroy'])->name('payment-methods.destroy');

    // Static Pages (Indonesian)
    Route::get('/halaman', [\App\Http\Controllers\Admin\PageController::class, 'index'])->name('pages.index');
    Route::get('/halaman/buat', [\App\Http\Controllers\Admin\PageController::class, 'create'])->name('pages.create');
    Route::post('/halaman', [\App\Http\Controllers\Admin\PageController::class, 'store'])->name('pages.store');
    Route::get('/halaman/{page}/edit', [\App\Http\Controllers\Admin\PageController::class, 'edit'])->name('pages.edit');
    Route::post('/halaman/{page}/update', [\App\Http\Controllers\Admin\PageController::class, 'update'])->name('pages.update');
    Route::post('/halaman/{page}/hapus', [\App\Http\Controllers\Admin\PageController::class, 'destroy'])->name('pages.destroy');

    // Banner (Indonesian)
    Route::get('/banner', [\App\Http\Controllers\Admin\BannerController::class, 'index'])->name('banners.index');
    Route::post('/banner', [\App\Http\Controllers\Admin\BannerController::class, 'store'])->name('banners.store');
    Route::post('/banner/{banner}/update', [\App\Http\Controllers\Admin\BannerController::class, 'update'])->name('banners.update');
    Route::post('/banner/{banner}/hapus', [\App\Http\Controllers\Admin\BannerController::class, 'destroy'])->name('banners.destroy');
    Route::post('/banner/{banner}/toggle', [\App\Http\Controllers\Admin\BannerController::class, 'toggle'])->name('banners.toggle');

    // Promo (Indonesian)
    Route::get('/promo', [\App\Http\Controllers\Admin\PromoController::class, 'index'])->name('promos.index');
    Route::post('/promo', [\App\Http\Controllers\Admin\PromoController::class, 'store'])->name('promos.store');
    Route::post('/promo/{promo}/update', [\App\Http\Controllers\Admin\PromoController::class, 'update'])->name('promos.update');
    Route::post('/promo/{promo}/hapus', [\App\Http\Controllers\Admin\PromoController::class, 'destroy'])->name('promos.destroy');
    Route::post('/promo/{promo}/toggle', [\App\Http\Controllers\Admin\PromoController::class, 'toggle'])->name('promos.toggle');
});

// Static Pages (Public - Indonesian)
Route::get('/halaman/{slug}', [\App\Http\Controllers\PageController::class, 'show'])->name('page.show');
