<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PaymentMethod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PaymentMethodController extends Controller
{


    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|image|max:2048',
            'account_number' => 'nullable|string|max:255',
            'account_name' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('payment-methods', 'public');
            $validated['image'] = '/storage/' . $path;
        }

        PaymentMethod::create($validated);

        return redirect()->route('admin.settings.index')->with('success', 'Metode pembayaran berhasil ditambahkan.');
    }

    public function update(Request $request, PaymentMethod $paymentMethod)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|image|max:2048',
            'account_number' => 'nullable|string|max:255',
            'account_name' => 'nullable|string|max:255',
            'is_active' => 'boolean',
        ]);

        if ($request->hasFile('image')) {
            // Delete old image if exists
            if ($paymentMethod->image) {
                $oldPath = str_replace('/storage/', '', $paymentMethod->image);
                Storage::disk('public')->delete($oldPath);
            }

            $path = $request->file('image')->store('payment-methods', 'public');
            $validated['image'] = '/storage/' . $path;
        }

        $paymentMethod->update($validated);

        return redirect()->route('admin.settings.index')->with('success', 'Metode pembayaran berhasil diperbarui.');
    }

    public function destroy(PaymentMethod $paymentMethod)
    {
        if ($paymentMethod->image) {
            $oldPath = str_replace('/storage/', '', $paymentMethod->image);
            Storage::disk('public')->delete($oldPath);
        }

        $paymentMethod->delete();

        return redirect()->route('admin.settings.index')->with('success', 'Metode pembayaran berhasil dihapus.');
    }
}
