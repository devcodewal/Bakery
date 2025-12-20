<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $guarded = [];

    public static function current()
    {
        return static::firstOrCreate([
            'id' => 1
        ], [
            'site_name' => 'BakeryShop',



            'contact_address' => 'Jl. Roti Enak No. 123, Jakarta Selatan',
            'contact_phone' => '+62 812 3456 7890',
            'contact_email' => 'hello@bakeryshop.id',
            'opening_hours' => 'Senin - Minggu: 07:00 - 20:00',
            'contact_google_map_link' => 'https://maps.google.com',
        ]);
    }
}
