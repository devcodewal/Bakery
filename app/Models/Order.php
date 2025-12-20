<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'order_number',
        'total_price',
        'discount_amount',
        'promo_id',
        'status',
        'payment_status',
        'payment_method',
        'shipping_address',
        'payment_url',
        'snap_token',
        'courier',
        'tracking_number',
        'payment_expired_at',
    ];

    protected $casts = [
        'payment_instructions' => 'array',
        'payment_expired_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
