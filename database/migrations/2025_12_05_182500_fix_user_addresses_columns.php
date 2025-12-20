<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('user_addresses', function (Blueprint $table) {
            if (!Schema::hasColumn('user_addresses', 'user_id')) {
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('label')->default('Rumah');
                $table->string('recipient_name');
                $table->string('recipient_phone');
                $table->text('address_line');
                $table->string('province')->nullable();
                $table->string('city')->nullable();
                $table->string('district')->nullable();
                $table->string('postal_code')->nullable();
                $table->boolean('is_primary')->default(false);
            }
        });
    }

    public function down(): void
    {
        // No down needed as this is a fix
    }
};
