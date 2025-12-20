<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserAddress extends Model
{
    protected $fillable = [
        'user_id',
        'label',
        'recipient_name',
        'recipient_phone',
        'address_line',
        'area_id',
        'province',
        'city',
        'district',
        'postal_code',
        'is_primary'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
