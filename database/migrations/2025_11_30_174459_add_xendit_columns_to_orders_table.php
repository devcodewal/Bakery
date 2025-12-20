<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('payment_url')->nullable()->after('total_price');
            $table->string('external_id')->nullable()->after('order_number');
            $table->dropColumn('snap_token');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->string('snap_token')->nullable();
            $table->dropColumn('payment_url');
            $table->dropColumn('external_id');
        });
    }
};
