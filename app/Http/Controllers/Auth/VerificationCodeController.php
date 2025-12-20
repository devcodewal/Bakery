<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\VerificationCodeMail;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class VerificationCodeController extends Controller
{
    public function show()
    {
        // If no register_data in session AND user is logged in AND verified, redirect to home
        if (!session('register_data') && Auth::check() && Auth::user()->hasVerifiedEmail()) {
            return redirect()->route('home');
        }

        $remaining_seconds = 0;
        if (session('verification_code_sent_time')) {
            $sentTime = \Illuminate\Support\Carbon::parse(session('verification_code_sent_time'));
            $diff = now()->diffInSeconds($sentTime);
            $remaining_seconds = (int) min(300, max(0, 300 - $diff));
        }

        return Inertia::render('Auth/VerifyEmail', [
            'status' => session('status'),
            'remaining_seconds' => $remaining_seconds
        ]);
    }

    public function verify(Request $request)
    {
        $request->validate([
            'code' => 'required|string|size:6',
        ]);

        // 1. Guest Flow (New Registration via Session) - Check this FIRST
        $registerData = session('register_data');

        if ($registerData) {
            // Verify Code against Session
            if ($request->code === strval($registerData['verification_code']) && now()->lessThan($registerData['verification_code_expires_at'])) {

                // Logout current user if any
                if (Auth::check()) {
                    Auth::logout();
                }

                // Create the User NOW
                $newUser = User::create([
                    'name' => $registerData['name'],
                    'email' => $registerData['email'],
                    'password' => $registerData['password'], // Already hashed in session
                    'email_verified_at' => now(), // Auto verify
                    'verification_code' => null,
                    'verification_code_expires_at' => null,
                ]);

                Auth::login($newUser);

                // Clear session
                session()->forget('register_data');

                return redirect()->intended(route('home', absolute: false));
            }

            return back()->withErrors(['code' => 'Kode verifikasi salah atau sudah kadaluarsa.']);
        }

        // 2. Authenticated User flow (Changing email, etc.)
        $user = Auth::user();

        if ($user) {
            if ($request->code === strval($user->verification_code) && now()->lessThan($user->verification_code_expires_at)) {
                $user->markEmailAsVerified();
                $user->verification_code = null;
                $user->verification_code_expires_at = null;
                $user->save();
                return redirect()->intended(route('home', absolute: false));
            }
            return back()->withErrors(['code' => 'Kode verifikasi salah atau sudah kadaluarsa.']);
        }

        // No session data and no authenticated user
        return redirect(route('register'))->withErrors(['email' => 'Sesi pendaftaran habis. Silakan daftar ulang.']);
    }

    public function resend(Request $request)
    {
        // 1. Auth Flow
        if (Auth::check()) {
            $user = Auth::user();
            if ($user->hasVerifiedEmail()) {
                return redirect()->intended(route('home', absolute: false));
            }
            $this->sendCodeToUser($user);
            return back()->with('status', 'verification-link-sent');
        }

        // 2. Guest Flow (Session)
        $registerData = session('register_data');
        if (!$registerData) {
            return redirect(route('register'));
        }

        // Rate Limit (5 Minutes)
        if (session('verification_code_sent_time') && now()->diffInSeconds(session('verification_code_sent_time')) < 300) {
            return back()->withErrors(['code' => 'Mohon tunggu 5 menit sebelum meminta kode baru.']);
        }

        // Generate New Code
        $code = rand(100000, 999999);
        $registerData['verification_code'] = $code;
        $registerData['verification_code_expires_at'] = now()->addMinutes(15);

        session(['register_data' => $registerData]);
        session(['verification_code_sent_time' => now()]);

        Mail::to($registerData['email'])->send(new VerificationCodeMail($code));

        return back()->with('status', 'verification-link-sent');
    }

    private function sendCodeToUser($user)
    {
        $key = 'verification_code_sent_' . $user->id;
        if (\Illuminate\Support\Facades\Cache::has($key)) {
            return; // Rate limited handled by caller or silently ignored
        }
        $code = rand(100000, 999999);
        $user->verification_code = $code;
        $user->verification_code_expires_at = now()->addMinutes(15);
        $user->save();

        Mail::to($user->email)->send(new VerificationCodeMail($code));
        \Illuminate\Support\Facades\Cache::put($key, true, 300);
    }
}
