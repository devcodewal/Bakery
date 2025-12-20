<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PaymentMethod;

class PaymentMethodSeeder extends Seeder
{
    public function run()
    {
        $methods = [
            ['name' => 'BCA', 'account_number' => '1234567890', 'account_name' => 'PT Bakery Shop'],
            ['name' => 'Mandiri', 'account_number' => '0987654321', 'account_name' => 'PT Bakery Shop'],
            ['name' => 'BRI', 'account_number' => '1122334455', 'account_name' => 'PT Bakery Shop'],
            ['name' => 'BNI', 'account_number' => '5544332211', 'account_name' => 'PT Bakery Shop'],
            ['name' => 'CIMB Niaga', 'account_number' => '6677889900', 'account_name' => 'PT Bakery Shop'],
            ['name' => 'QRIS', 'account_number' => null, 'account_name' => 'Bakery Shop QRIS'],
            ['name' => 'GoPay', 'account_number' => '081234567890', 'account_name' => 'Bakery Shop'],
            ['name' => 'OVO', 'account_number' => '081234567890', 'account_name' => 'Bakery Shop'],
            ['name' => 'Dana', 'account_number' => '081234567890', 'account_name' => 'Bakery Shop'],
            ['name' => 'ShopeePay', 'account_number' => '081234567890', 'account_name' => 'Bakery Shop'],
        ];

        foreach ($methods as $method) {
            PaymentMethod::create($method);
        }
    }
}
