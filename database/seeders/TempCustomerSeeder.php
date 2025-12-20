<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class TempCustomerSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'customer@test.com'],
            [
                'name' => 'Customer Test',
                'password' => Hash::make('password'),
                'role' => 'customer',
            ]
        );
        $this->command->info('Customer user created/updated.');
    }
}
