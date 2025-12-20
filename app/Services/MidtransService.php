<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class MidtransService
{
    protected $serverKey;
    protected $clientKey;
    protected $isProduction;

    public function __construct()
    {
        $this->serverKey = config('services.midtrans.server_key');
        $this->clientKey = config('services.midtrans.client_key');
        $this->isProduction = config('services.midtrans.is_production', false);

        // Configure Midtrans
        \Midtrans\Config::$serverKey = $this->serverKey;
        \Midtrans\Config::$isProduction = $this->isProduction;
        \Midtrans\Config::$isSanitized = true;
        \Midtrans\Config::$is3ds = true;
    }

    /**
     * Get Midtrans Client Key for frontend
     */
    public function getClientKey()
    {
        return $this->clientKey;
    }

    /**
     * Get Snap URL for frontend
     */
    public function getSnapUrl()
    {
        return $this->isProduction
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';
    }

    /**
     * Create Snap transaction and return snap token
     */
    public function createTransaction($order)
    {
        if (empty($this->serverKey)) {
            throw new \Exception('Midtrans Server Key is missing.');
        }

        // Build item details from order items
        $itemDetails = [];
        foreach ($order->items as $item) {
            $itemDetails[] = [
                'id' => 'PROD-' . $item->product_id,
                'price' => (int) $item->price,
                'quantity' => $item->quantity,
                'name' => substr($item->product->name, 0, 50), // Max 50 chars
            ];
        }

        // Add shipping if exists
        $subtotal = $order->items->sum(fn($item) => $item->price * $item->quantity);
        $shippingCost = (int) ($order->total_price - $subtotal + ($order->discount_amount ?? 0));

        if ($shippingCost > 0) {
            $itemDetails[] = [
                'id' => 'SHIPPING',
                'price' => $shippingCost,
                'quantity' => 1,
                'name' => 'Ongkos Kirim',
            ];
        }

        // Add discount if exists
        if (($order->discount_amount ?? 0) > 0) {
            $itemDetails[] = [
                'id' => 'DISCOUNT',
                'price' => -1 * (int) $order->discount_amount,
                'quantity' => 1,
                'name' => 'Diskon Promo',
            ];
        }

        // Parse shipping address
        $addressParts = explode('|', $order->shipping_address ?? '');
        $customerName = $addressParts[0] ?? $order->user->name;
        $customerPhone = $addressParts[1] ?? ($order->user->phone ?? '08123456789');

        $params = [
            'transaction_details' => [
                'order_id' => $order->order_number,
                'gross_amount' => (int) $order->total_price,
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $customerName,
                'email' => $order->user->email,
                'phone' => $customerPhone,
            ],
            'callbacks' => [
                'finish' => route('orders.show', $order->id),
            ],
            'expiry' => [
                'unit' => 'hour',
                'duration' => 24,
            ],
        ];

        Log::info('Midtrans Request:', $params);

        try {
            $snapToken = \Midtrans\Snap::getSnapToken($params);

            Log::info('Midtrans Snap Token generated: ' . $snapToken);

            return [
                'snap_token' => $snapToken,
                'redirect_url' => $this->isProduction
                    ? 'https://app.midtrans.com/snap/v2/vtweb/' . $snapToken
                    : 'https://app.sandbox.midtrans.com/snap/v2/vtweb/' . $snapToken,
            ];
        } catch (\Exception $e) {
            Log::error('Midtrans Error: ' . $e->getMessage());
            throw new \Exception('Gagal membuat transaksi Midtrans: ' . $e->getMessage());
        }
    }

    /**
     * Check transaction status
     */
    public function checkTransactionStatus($orderId)
    {
        try {
            $status = \Midtrans\Transaction::status($orderId);
            return $status;
        } catch (\Exception $e) {
            Log::error('Midtrans Status Check Error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Handle notification from Midtrans webhook
     */
    public function handleNotification($notification)
    {
        $transactionStatus = $notification->transaction_status;
        $fraudStatus = $notification->fraud_status ?? 'accept';
        $orderId = $notification->order_id;

        Log::info('Midtrans Notification:', [
            'order_id' => $orderId,
            'transaction_status' => $transactionStatus,
            'fraud_status' => $fraudStatus,
        ]);

        // Determine payment status
        if ($transactionStatus == 'capture') {
            if ($fraudStatus == 'accept') {
                return ['status' => 'paid', 'order_id' => $orderId];
            }
        } elseif ($transactionStatus == 'settlement') {
            return ['status' => 'paid', 'order_id' => $orderId];
        } elseif ($transactionStatus == 'pending') {
            return ['status' => 'pending', 'order_id' => $orderId];
        } elseif (in_array($transactionStatus, ['deny', 'expire', 'cancel'])) {
            return ['status' => 'failed', 'order_id' => $orderId];
        }

        return ['status' => 'unknown', 'order_id' => $orderId];
    }
}
