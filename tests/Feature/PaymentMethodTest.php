<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentMethodTest extends TestCase
{
    // use RefreshDatabase; // Don't use this to avoid wiping user's db if they are using local db

    public function test_admin_can_add_payment_method()
    {
        $admin = User::where('role', 'admin')->first();
        if (!$admin) {
            $admin = User::factory()->create(['role' => 'admin', 'email' => 'admin_test_' . time() . '@example.com']);
        }

        $response = $this->actingAs($admin)
            ->post(route('admin.payment-methods.store'), [
                'name' => 'Test Payment Method',
                'account_number' => '1234567890',
                'account_name' => 'Test Account',
                'is_active' => true,
            ]);

        if ($response->status() === 500) {
            dump($response->exception->getMessage());
            dump($response->exception->getTraceAsString());
        }

        $response->assertStatus(302);
        $response->assertSessionHas('success');
    }
}
