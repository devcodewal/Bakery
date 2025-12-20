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
            $table->string('feature_1_title')->nullable()->after('hero_image');
            $table->text('feature_1_description')->nullable()->after('feature_1_title');

            $table->string('feature_2_title')->nullable()->after('feature_1_description');
            $table->text('feature_2_description')->nullable()->after('feature_2_title');

            $table->string('feature_3_title')->nullable()->after('feature_2_description');
            $table->text('feature_3_description')->nullable()->after('feature_3_title');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn([
                'feature_1_title',
                'feature_1_description',
                'feature_2_title',
                'feature_2_description',
                'feature_3_title',
                'feature_3_description',
            ]);
        });
    }
};
