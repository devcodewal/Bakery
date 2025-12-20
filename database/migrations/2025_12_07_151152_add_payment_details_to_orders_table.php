<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('tripay_reference')->nullable()->after('payment_url');
            $table->string('pay_code')->nullable()->after('tripay_reference');
            $table->string('qr_url')->nullable()->after('pay_code');
            $table->string('qr_string')->nullable()->after('qr_url');
            $table->timestamp('payment_expired_at')->nullable()->after('qr_string');
            $table->json('payment_instructions')->nullable()->after('payment_expired_at');
            $table->string('payment_name')->nullable()->after('payment_instructions');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'tripay_reference',
                'pay_code',
                'qr_url',
                'qr_string',
                'payment_expired_at',
                'payment_instructions',
                'payment_name',
            ]);
        });
    }
};
