<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Order;
use App\Models\OrderItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CancelExpiredOrders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'orders:cancel-expired';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Cancel unpaid orders that have passed the 1-hour expiration time and restore stock.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $expirationTime = Carbon::now()->subHour();

        $expiredOrders = Order::where('status', 'pending')
            ->where('payment_status', 'unpaid')
            ->where('created_at', '<', $expirationTime)
            ->get();

        if ($expiredOrders->isEmpty()) {
            $this->info('No expired orders found.');
            return;
        }

        foreach ($expiredOrders as $order) {
            try {
                DB::beginTransaction();

                // Restore Stock
                foreach ($order->items as $item) {
                    $product = $item->product;
                    if ($product) {
                        $product->stock += $item->quantity;
                        $product->save();
                    }
                }

                // Update Order Status
                $order->status = 'cancelled';
                $order->payment_status = 'expired'; // Or 'failed'
                $order->save();

                DB::commit();

                Log::info("Order #{$order->order_number} cancelled due to expiration.");
                $this->info("Order #{$order->order_number} cancelled.");

            } catch (\Exception $e) {
                DB::rollBack();
                Log::error("Failed to cancel order #{$order->order_number}: " . $e->getMessage());
                $this->error("Failed to cancel order #{$order->order_number}.");
            }
        }

        $this->info('Expired orders processed successfully.');
    }
}
