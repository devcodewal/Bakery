<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class ResetPasswordController extends Controller
{
    public function create(Request $request)
    {
        return Inertia::render('Auth/ResetPassword', [
            'email' => $request->email,
            'status' => session('status'),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'code' => 'required|string|size:6',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || strval($user->verification_code) !== $request->code || now()->greaterThan($user->verification_code_expires_at)) {
            return back()->withErrors(['code' => 'Kode verifikasi salah atau sudah kadaluarsa.']);
        }

        // Update Password
        $user->forceFill([
            'password' => Hash::make($request->password),
            'verification_code' => null,
            'verification_code_expires_at' => null,
        ])->save();

        return redirect()->route('login')->with('status', 'Kata sandi Anda telah berhasil direset. Silakan masuk.');
    }
}
