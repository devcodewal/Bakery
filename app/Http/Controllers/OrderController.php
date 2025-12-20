<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        // Auto-cancel expired pending orders first
        $expiredOrders = Order::where('user_id', Auth::id())
            ->where('status', 'pending')
            ->where('payment_status', 'unpaid')
            ->whereNotNull('payment_expired_at')
            ->where('payment_expired_at', '<', now())
            ->with('items.product')
            ->get();

        foreach ($expiredOrders as $expiredOrder) {
            // Restore stock for each item
            foreach ($expiredOrder->items as $item) {
                if ($item->product) {
                    $item->product->stock += $item->quantity;
                    $item->product->stock_change_reason = 'Pembayaran order ' . $expiredOrder->order_number . ' kadaluarsa';
                    $item->product->save();
                }
            }
            // Update order status to cancelled
            $expiredOrder->update(['status' => 'cancelled']);
        }

        $query = Order::where('user_id', Auth::id())
            ->with('items.product')
            ->withCount('items')
            ->latest();

        // Default to 'pending' if no status is provided (since we removed 'all' tab)
        $status = $request->input('status', 'pending');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $orders = $query->paginate(10)->withQueryString();

        return Inertia::render('Public/Orders/Index', [
            'orders' => $orders,
            'filteredStatus' => $status,
        ]);
    }

    public function show(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            abort(403);
        }

        $order->load('items.product');

        return Inertia::render('Public/Orders/Show', [
            'order' => $order,
        ]);
    }

    public function complete(Order $order)
    {
        if ($order->user_id !== Auth::id()) {
            abort(403);
        }

        if ($order->status !== 'shipped') {
            return back()->with('error', 'Pesanan tidak dapat diselesaikan karena status belum dikirim.');
        }

        $order->update([
            'status' => 'completed'
        ]);

        // Delete order-specific chat messages when order is completed
        Message::where('user_id', $order->user_id)
            ->where('order_id', $order->id)
            ->delete();

        return back()->with('success', 'Pesanan berhasil diterima.');
    }
}
