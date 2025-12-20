<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    public function index()
    {
        $settings = SiteSetting::first() ?? new SiteSetting();
        $paymentMethods = \App\Models\PaymentMethod::latest()->get();

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $settings,
            'paymentMethods' => $paymentMethods,
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'site_name' => 'required|string|max:255',
            'site_description' => 'nullable|string',
            'logo' => 'nullable|image|max:2048',

            // Promo Section
            'promo_badge' => 'nullable|string|max:100',
            'promo_title' => 'nullable|string|max:255',
            'promo_subtitle' => 'nullable|string|max:255',
            'promo_description' => 'nullable|string',
            'promo_button_text' => 'nullable|string|max:100',
            'promo_image' => 'nullable|image|max:10240',

            // Contact
            'contact_email' => 'nullable|email',
            'contact_phone' => 'nullable|string',
            'contact_address' => 'nullable|string',
            'opening_hours' => 'nullable|string',
            'contact_google_map_link' => 'nullable|string',
            'footer_description' => 'nullable|string',
        ]);

        $settings = SiteSetting::first();
        if (!$settings) {
            $settings = new SiteSetting();
        }

        $imageFields = [
            'logo',
            'promo_image'
        ];

        $data = $request->except($imageFields);

        foreach ($imageFields as $field) {
            if ($request->hasFile($field)) {
                if ($settings->$field) {
                    Storage::disk('public')->delete($settings->$field);
                }
                $data[$field] = $request->file($field)->store('settings', 'public');
            }
        }

        $settings->fill($data);
        $settings->save();

        return redirect()->back()->with('success', 'Pengaturan situs berhasil diperbarui.');
    }
}
