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
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('site_name')->default('BakeryShop');

            // Hero Section
            $table->string('hero_title')->nullable();
            $table->text('hero_description')->nullable();
            $table->string('hero_cta_text')->default('Pesan Sekarang');
            $table->string('hero_image')->nullable();

            // About Section
            $table->string('about_title')->nullable();
            $table->text('about_description')->nullable();
            $table->string('about_image')->nullable();

            $table->string('about_hero_title')->nullable();
            $table->text('about_hero_description')->nullable();
            $table->string('about_hero_bg_image')->nullable();

            $table->string('about_story_title')->nullable();
            $table->text('about_story_description')->nullable();
            $table->string('about_story_image')->nullable();

            $table->string('about_dedication_title')->nullable();
            $table->text('about_dedication_description')->nullable();
            $table->string('about_dedication_image')->nullable();

            // Contact Info
            $table->text('contact_address')->nullable();
            $table->string('contact_phone')->nullable();
            $table->string('contact_email')->nullable();

            // Social Media
            $table->string('social_facebook')->nullable();
            $table->string('social_instagram')->nullable();
            $table->text('contact_google_map_link')->nullable(); // Changed to text for long URLs

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
