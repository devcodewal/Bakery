<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\MidtransService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MidtransCallbackController extends Controller
{
    protected $midtransService;

    public function __construct(MidtransService $midtransService)
    {
        $this->midtransService = $midtransService;
    }

    /**
     * Handle Midtrans notification webhook
     */
    public function handle(Request $request)
    {
        try {
            // Handle test ping from Midtrans dashboard
            $payload = $request->all();
            if (empty($payload) || isset($payload['test']) || !isset($payload['transaction_id'])) {
                Log::info('Midtrans: Test ping received');
                return response()->json(['status' => 'ok', 'message' => 'Callback URL is working']);
            }

            // Get notification from Midtrans
            $notification = new \Midtrans\Notification();

            $result = $this->midtransService->handleNotification($notification);

            $order = Order::where('order_number', $result['order_id'])->first();

            if (!$order) {
                Log::warning('Midtrans: Order not found - ' . $result['order_id']);
                return response()->json(['status' => 'error', 'message' => 'Order not found'], 404);
            }

            // Update order based on payment status
            if ($result['status'] === 'paid') {
                if ($order->payment_status !== 'paid') {
                    $order->update([
                        'payment_status' => 'paid',
                        'status' => 'processing',
                    ]);

                    Log::info('Midtrans: Payment successful for order ' . $order->order_number);

                    // Send email payment success
                    try {
                        $order->load(['items.product', 'user']);
                        \Illuminate\Support\Facades\Mail::to($order->user->email)
                            ->send(new \App\Mail\PaymentSuccess($order));
                    } catch (\Exception $e) {
                        Log::warning('Email payment success failed: ' . $e->getMessage());
                    }
                }
            } elseif ($result['status'] === 'failed') {
                if ($order->status === 'pending') {
                    // Restore stock
                    foreach ($order->items as $item) {
                        $item->product->stock += $item->quantity;
                        $item->product->stock_change_reason = 'Pembayaran gagal/expired - ' . $order->order_number;
                        $item->product->save();
                    }

                    $order->update([
                        'status' => 'cancelled',
                        'payment_status' => 'failed',
                    ]);

                    Log::info('Midtrans: Payment failed for order ' . $order->order_number);
                }
            }

            return response()->json(['status' => 'ok']);
        } catch (\Exception $e) {
            Log::error('Midtrans Callback Error: ' . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Handle finish redirect from Midtrans
     */
    public function finish(Request $request)
    {
        // Midtrans can send order_id or order_id in different ways
        $orderId = $request->order_id ?? $request->input('order_id');
        $transactionStatus = $request->transaction_status ?? $request->input('transaction_status');

        Log::info('Midtrans Finish Redirect:', $request->all());

        // Try to find order by order_number
        $order = Order::where('order_number', $orderId)->first();

        // If not found, try to find by snap_token (last order with pending status)
        if (!$order && !$orderId) {
            $order = Order::where('user_id', auth()->id())
                ->where('payment_status', 'unpaid')
                ->latest()
                ->first();
        }

        if (!$order) {
            return redirect()->route('orders.index')->with('error', 'Pesanan tidak ditemukan.');
        }

        // Check latest status from Midtrans
        $status = $this->midtransService->checkTransactionStatus($orderId);

        if ($status && in_array($status->transaction_status, ['settlement', 'capture'])) {
            if ($order->payment_status !== 'paid') {
                $order->update([
                    'payment_status' => 'paid',
                    'status' => 'processing',
                ]);

                // Send email payment success
                try {
                    $order->load(['items.product', 'user']);
                    \Illuminate\Support\Facades\Mail::to($order->user->email)
                        ->send(new \App\Mail\PaymentSuccess($order));
                    Log::info('Email payment success sent for order ' . $order->order_number);
                } catch (\Exception $e) {
                    Log::warning('Email payment success failed: ' . $e->getMessage());
                }
            }
        }

        return redirect()->route('orders.show', $order->id);
    }
}
