<?php

namespace App\Observers;

use App\Models\Product;
use App\Models\StockHistory;

class ProductObserver
{
    /**
     * Handle the Product "updated" event.
     */
    public function updated(Product $product): void
    {
        if ($product->isDirty('stock')) {
            $oldStock = $product->getOriginal('stock');
            $newStock = $product->stock;
            $difference = $newStock - $oldStock;

            if ($difference != 0) {
                StockHistory::create([
                    'product_id' => $product->id,
                    'type' => $difference > 0 ? 'in' : 'out',
                    'quantity' => abs($difference),
                    'note' => $product->stock_change_reason ?? 'Update Manual',
                ]);
            }
        }
    }
}
