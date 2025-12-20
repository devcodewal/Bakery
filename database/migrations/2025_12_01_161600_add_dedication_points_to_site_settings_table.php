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
        Schema::table('site_settings', function (Blueprint $table) {
            $table->string('about_dedication_point_1')->nullable()->after('about_dedication_image');
            $table->string('about_dedication_point_2')->nullable()->after('about_dedication_point_1');
            $table->string('about_dedication_point_3')->nullable()->after('about_dedication_point_2');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn([
                'about_dedication_point_1',
                'about_dedication_point_2',
                'about_dedication_point_3',
            ]);
        });
    }
};
