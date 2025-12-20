<?php

namespace App\Http\Controllers;

use App\Models\Promo;
use Illuminate\Http\Request;

class PromoController extends Controller
{
    /**
     * Validate promo code via AJAX
     */
    public function validate(Request $request)
    {
        $request->validate([
            'code' => 'required|string',
            'subtotal' => 'required|numeric|min:0',
            'shipping_cost' => 'nullable|numeric|min:0',
        ]);

        $code = strtoupper($request->code);
        $subtotal = $request->subtotal;
        $shippingCost = $request->shipping_cost ?? 0;

        $promo = Promo::where('code', $code)->first();

        if (!$promo) {
            return response()->json([
                'valid' => false,
                'message' => 'Kode promo tidak ditemukan',
            ]);
        }

        $validation = $promo->isValid($subtotal);

        if (!$validation['valid']) {
            return response()->json($validation);
        }

        $discount = $promo->calculateDiscount($subtotal, $shippingCost);

        return response()->json([
            'valid' => true,
            'message' => 'Promo berhasil diterapkan!',
            'promo' => [
                'id' => $promo->id,
                'code' => $promo->code,
                'name' => $promo->name,
                'type' => $promo->type,
                'type_label' => $promo->type_label,
                'discount_label' => $promo->discount_label,
            ],
            'discount' => $discount,
        ]);
    }
}
