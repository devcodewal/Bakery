<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Promo extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'type',
        'discount_type',
        'discount_value',
        'min_purchase',
        'max_discount',
        'usage_limit',
        'usage_count',
        'is_active',
        'starts_at',
        'ends_at',
    ];

    protected $casts = [
        'discount_value' => 'decimal:2',
        'min_purchase' => 'decimal:2',
        'max_discount' => 'decimal:2',
        'is_active' => 'boolean',
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
    ];

    /**
     * Scope untuk promo yang aktif dan dalam jadwal
     */
    public function scopeActive($query)
    {
        $now = Carbon::now();

        return $query->where('is_active', true)
            ->where(function ($q) use ($now) {
                $q->whereNull('starts_at')
                    ->orWhere('starts_at', '<=', $now);
            })
            ->where(function ($q) use ($now) {
                $q->whereNull('ends_at')
                    ->orWhere('ends_at', '>=', $now);
            })
            ->where(function ($q) {
                $q->whereNull('usage_limit')
                    ->orWhereColumn('usage_count', '<', 'usage_limit');
            });
    }

    /**
     * Validasi apakah promo bisa digunakan
     */
    public function isValid($subtotal = 0)
    {
        $now = Carbon::now();

        // Check active
        if (!$this->is_active) {
            return ['valid' => false, 'message' => 'Promo tidak aktif'];
        }

        // Check start date
        if ($this->starts_at && $this->starts_at > $now) {
            return ['valid' => false, 'message' => 'Promo belum dimulai'];
        }

        // Check end date
        if ($this->ends_at && $this->ends_at < $now) {
            return ['valid' => false, 'message' => 'Promo sudah berakhir'];
        }

        // Check usage limit
        if ($this->usage_limit && $this->usage_count >= $this->usage_limit) {
            return ['valid' => false, 'message' => 'Kuota promo sudah habis'];
        }

        // Check minimum purchase
        if ($this->min_purchase && $subtotal < $this->min_purchase) {
            return [
                'valid' => false,
                'message' => 'Minimum belanja Rp ' . number_format((float)$this->min_purchase, 0, ',', '.')
            ];
        }

        return ['valid' => true, 'message' => 'Promo valid'];
    }

    /**
     * Hitung diskon berdasarkan tipe promo
     */
    public function calculateDiscount($subtotal, $shippingCost = 0)
    {
        $discount = 0;

        if ($this->type === 'shipping') {
            // Diskon ongkir
            if ($this->discount_type === 'percentage') {
                $discount = $shippingCost * ($this->discount_value / 100);
            } else {
                $discount = min($this->discount_value, $shippingCost);
            }
        } else {
            // Diskon produk
            if ($this->discount_type === 'percentage') {
                $discount = $subtotal * ($this->discount_value / 100);
            } else {
                $discount = min($this->discount_value, $subtotal);
            }
        }

        // Apply max discount cap if set
        if ($this->max_discount && $discount > $this->max_discount) {
            $discount = $this->max_discount;
        }

        return round($discount, 0);
    }

    /**
     * Increment usage count
     */
    public function incrementUsage()
    {
        $this->increment('usage_count');
    }

    /**
     * Get discount display text
     */
    public function getDiscountLabelAttribute()
    {
        if ($this->discount_type === 'percentage') {
            return $this->discount_value . '%';
        }
        return 'Rp ' . number_format((float)$this->discount_value, 0, ',', '.');
    }

    /**
     * Get type label
     */
    public function getTypeLabelAttribute()
    {
        return $this->type === 'shipping' ? 'Ongkir' : 'Produk';
    }
}
