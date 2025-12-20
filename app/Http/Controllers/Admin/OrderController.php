<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Message;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with(['user', 'items.product'])->latest();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where('order_number', 'like', "%{$search}%")
                ->orWhereHas('user', function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%");
                });
        }

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $orders = $query->paginate(10)->withQueryString();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    public function update(Request $request, Order $order)
    {
        $request->validate([
            'status' => 'required|in:pending,processing,shipped,completed,cancelled',
            'tracking_number' => 'nullable|string|max:255',
        ]);

        $previousStatus = $order->status;

        $order->update([
            'status' => $request->status,
            'tracking_number' => $request->tracking_number,
        ]);

        // Send email when order shipped
        if ($request->status === 'shipped' && $previousStatus !== 'shipped') {
            try {
                $order->load(['items.product', 'user']);
                \Illuminate\Support\Facades\Mail::to($order->user->email)
                    ->send(new \App\Mail\OrderShipped($order));
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning('Email order shipped failed: ' . $e->getMessage());
            }
        }

        // Delete order-specific chat messages when order is completed
        if ($request->status === 'completed' && $previousStatus !== 'completed') {
            Message::where('user_id', $order->user_id)
                ->where('order_id', $order->id)
                ->delete();
        }

        return redirect()->back()->with('success', 'Status pesanan berhasil diperbarui.');
    }
}
