<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Promo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Session;
use Inertia\Inertia;

class CheckoutController extends Controller
{
    protected $biteship;
    protected $midtransService;

    public function __construct(\App\Services\BiteshipService $biteship, \App\Services\MidtransService $midtransService)
    {
        $this->biteship = $biteship;
        $this->midtransService = $midtransService;
    }

    public function index(Request $request)
    {
        $cart = $this->getCart();

        if (!$cart || $cart->items->isEmpty()) {
            return redirect()->route('cart.index')->with('error', 'Keranjang belanja Anda kosong.');
        }

        $query = $cart->items()->with('product');

        // Filter by specific items if provided (from Cart Selection)
        if ($request->has('items')) {
            $itemIds = explode(',', $request->input('items'));
            $query->whereIn('id', $itemIds);
        }

        $cartItems = $query->get();

        if ($cartItems->isEmpty()) {
            return redirect()->route('cart.index')->with('error', 'Tidak ada item yang dipilih.');
        }

        $subtotal = $cartItems->reduce(function ($carry, $item) {
            return $carry + ($item->product->price * $item->quantity);
        }, 0);

        $userAddresses = Auth::user() ? Auth::user()->addresses()->orderBy('is_primary', 'desc')->orderBy('created_at', 'desc')->get() : [];

        return Inertia::render('Public/Checkout/Index', [
            'cartItems' => $cartItems,
            'subtotal' => $subtotal,
            'user' => Auth::user(),
            'userAddresses' => $userAddresses,
            'midtransClientKey' => $this->midtransService->getClientKey(),
            'midtransSnapUrl' => $this->midtransService->getSnapUrl(),
        ]);
    }

    public function storeAddress(Request $request)
    {
        $request->validate([
            'recipient_name' => 'required|string',
            'recipient_phone' => 'required|string',
            'address_line' => 'required|string',
            'province' => 'required|string',
            'city' => 'required|string',
            'district' => 'required|string',
            'postal_code' => 'required|string',
            'area_id' => 'required|string', // Biteship Area ID
            'is_primary' => 'boolean'
        ]);

        $user = Auth::user();

        if ($request->is_primary) {
            $user->addresses()->update(['is_primary' => false]);
        }

        // Auto-set primary if it's the first address
        $isPrimary = $request->is_primary || $user->addresses()->count() === 0;

        $user->addresses()->create([
            'label' => $request->label ?? 'Rumah',
            'recipient_name' => $request->recipient_name,
            'recipient_phone' => $request->recipient_phone,
            'address_line' => $request->address_line,
            'province' => $request->province,
            'city' => $request->city,
            'district' => $request->district,
            'postal_code' => $request->postal_code,
            'area_id' => $request->area_id,
            'is_primary' => $isPrimary
        ]);

        return back()->with('success', 'Alamat berhasil disimpan.');
    }

    public function searchArea(Request $request)
    {
        $query = $request->input('query');
        if (strlen($query) < 3)
            return response()->json([]);

        $areas = $this->biteship->searchArea($query);
        return response()->json($areas);
    }

    public function checkShipping(Request $request)
    {
        $originAreaId = env('BITESHIP_ORIGIN_AREA_ID', 'IDNP9IDNC165IDND1183IDZ41357');
        $destinationAreaId = $request->area_id;

        $items = [];
        $cart = $this->getCart();
        foreach ($cart->items as $item) {
            $items[] = [
                'name' => $item->product->name,
                'description' => 'Roti',
                'value' => $item->product->price,
                'length' => 10,
                'width' => 10,
                'height' => 5,
                'weight' => 5,
                'quantity' => $item->quantity
            ];
        }

        $rates = $this->biteship->getRates($originAreaId, $destinationAreaId, $items);
        return response()->json($rates);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'area_id' => 'required',
            'courier' => 'required',
            'shipping_cost' => 'required|numeric',
            'notes' => 'nullable|string',
            'cart_item_ids' => 'nullable|array',
            'promo_code' => 'nullable|string',
        ]);

        $cart = $this->getCart();

        if (!$cart || $cart->items->isEmpty()) {
            return redirect()->route('cart.index')->with('error', 'Keranjang belanja Anda kosong.');
        }

        try {
            DB::beginTransaction();

            $query = $cart->items()->with('product');

            // Filter if specific IDs are provided
            $specificIds = $request->input('cart_item_ids');
            if (!empty($specificIds)) {
                $query->whereIn('id', $specificIds);
            }

            $cartItems = $query->get();

            if ($cartItems->isEmpty()) {
                throw new \Exception('Tidak ada item yang dapat diproses.');
            }

            $subtotal = $cartItems->reduce(function ($carry, $item) {
                return $carry + ($item->product->price * $item->quantity);
            }, 0);

            // Handle Promo
            $promoId = null;
            $discountAmount = 0;

            if ($request->promo_code) {
                $promo = Promo::where('code', strtoupper($request->promo_code))->first();

                if ($promo) {
                    $validation = $promo->isValid($subtotal);

                    if ($validation['valid']) {
                        $discountAmount = $promo->calculateDiscount($subtotal, $request->shipping_cost);
                        $promoId = $promo->id;

                        // Increment usage count
                        $promo->incrementUsage();
                    }
                }
            }

            $totalPrice = $subtotal + $request->shipping_cost - $discountAmount;

            $orderNumber = 'ORD-' . strtoupper(uniqid());

            $order = Order::create([
                'user_id' => Auth::id(),
                'promo_id' => $promoId,
                'order_number' => $orderNumber,
                'total_price' => $totalPrice,
                'discount_amount' => $discountAmount,
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'payment_method' => 'Pembayaran Instan',
                'shipping_address' => $request->name . '|' . $request->phone . '|' . $request->address . ', Area ID: ' . $request->area_id,
                'courier' => $request->courier,
            ]);

            foreach ($cartItems as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'quantity' => $item->quantity,
                    'price' => $item->product->price,
                ]);

                $item->product->stock_change_reason = 'Order ' . $orderNumber;
                $item->product->stock -= $item->quantity;
                $item->product->save();
            }

            // Generate Midtrans Snap Token
            $order->load(['items.product', 'user']);
            $paymentDetails = $this->midtransService->createTransaction($order);

            $order->snap_token = $paymentDetails['snap_token'];
            $order->payment_url = $paymentDetails['redirect_url'];
            $order->payment_expired_at = now()->addDay();
            $order->save();

            // Cleanup Cart: Only delete processed items
            if (!empty($specificIds)) {
                $cart->items()->whereIn('id', $specificIds)->delete();
                // If cart is empty now, delete container
                if ($cart->items()->count() === 0) {
                    $cart->delete();
                }
            } else {
                $cart->items()->delete();
                $cart->delete();
            }

            DB::commit();

            // Send Telegram notification for new order
            try {
                $order->load(['items.product', 'user']);
                $telegramService = new \App\Services\TelegramService();
                $telegramService->sendOrderNotification($order);
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning('Telegram notification failed: ' . $e->getMessage());
            }

            // Send email confirmation
            try {
                \Illuminate\Support\Facades\Mail::to($order->user->email)
                    ->send(new \App\Mail\OrderConfirmation($order));
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning('Email notification failed: ' . $e->getMessage());
            }

            return redirect()->route('checkout.payment', ['order' => $order->id]);

        } catch (\Exception $e) {
            DB::rollBack();
            \Illuminate\Support\Facades\Log::error('Checkout Error: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan: ' . $e->getMessage());
        }
    }

    public function payment(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            abort(403);
        }

        // Eager load items with product
        $order->load(['items.product']);

        // If payment is already marked as paid OR order is already processing/beyond, redirect to order details
        if ($order->payment_status === 'paid' || in_array($order->status, ['processing', 'shipped', 'completed'])) {
            // Auto-update payment status if admin manually set to processing
            if ($order->payment_status !== 'paid' && $order->status === 'processing') {
                $order->update(['payment_status' => 'paid']);
            }
            return redirect()->route('orders.show', $order);
        }

        // Check if expired
        $isExpired = $order->payment_expired_at && now()->gt($order->payment_expired_at);

        // If expired and still pending, auto-cancel the order
        if ($isExpired && $order->status === 'pending' && $order->payment_status === 'unpaid') {
            // Restore stock for each item
            foreach ($order->items as $item) {
                $item->product->stock += $item->quantity;
                $item->product->stock_change_reason = 'Pembayaran order ' . $order->order_number . ' kadaluarsa';
                $item->product->save();
            }

            // Update order status to cancelled
            $order->update([
                'status' => 'cancelled',
            ]);
        }

        return Inertia::render('Public/Checkout/Payment', [
            'order' => $order,
            'isExpired' => $isExpired,
            'midtransClientKey' => $this->midtransService->getClientKey(),
            'midtransSnapUrl' => $this->midtransService->getSnapUrl(),
        ]);
    }

    public function checkPaymentStatus(Order $order)
    {
        // First check: If admin has manually set order to processing/shipped/completed
        if (in_array($order->status, ['processing', 'shipped', 'completed'])) {
            // Auto-update payment status if needed
            if ($order->payment_status !== 'paid') {
                $order->update(['payment_status' => 'paid']);
            }

            return response()->json([
                'status' => 'paid',
                'redirect_url' => route('orders.show', $order->id)
            ]);
        }

        // Second check: Verify with Midtrans API
        try {
            $midtransStatus = $this->midtransService->checkTransactionStatus($order->order_number);

            if ($midtransStatus && $midtransStatus->transaction_status === 'settlement') {
                if ($order->payment_status !== 'paid') {
                    $order->update([
                        'payment_status' => 'paid',
                        'status' => 'processing',
                    ]);
                }

                return response()->json([
                    'status' => 'paid',
                    'redirect_url' => route('orders.show', $order->id)
                ]);
            }
        } catch (\Exception $e) {
            // Log error but continue
        }

        return response()->json([
            'status' => $order->payment_status,
        ]);
    }

    private function getCart()
    {
        if (Auth::check()) {
            return Cart::where('user_id', Auth::id())->first();
        }

        $sessionId = Session::getId();
        return Cart::where('session_id', $sessionId)->first();
    }
}
