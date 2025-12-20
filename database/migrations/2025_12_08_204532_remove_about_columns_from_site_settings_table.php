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
            $columns = [
                'about_hero_title',
                'about_hero_description',
                'about_hero_bg_image',
                'about_story_title',
                'about_story_description',
                'about_story_image',
                'about_dedication_title',
                'about_dedication_description',
                'about_dedication_image',
                'about_dedication_point_1',
                'about_dedication_point_2',
                'about_dedication_point_3',
            ];

            foreach ($columns as $column) {
                if (Schema::hasColumn('site_settings', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->string('about_hero_title')->nullable();
            $table->text('about_hero_description')->nullable();
            $table->string('about_hero_bg_image')->nullable();
            $table->string('about_story_title')->nullable();
            $table->text('about_story_description')->nullable();
            $table->string('about_story_image')->nullable();
            $table->string('about_dedication_title')->nullable();
            $table->text('about_dedication_description')->nullable();
            $table->string('about_dedication_image')->nullable();
            $table->string('about_dedication_point_1')->nullable();
            $table->string('about_dedication_point_2')->nullable();
            $table->string('about_dedication_point_3')->nullable();
        });
    }
};
