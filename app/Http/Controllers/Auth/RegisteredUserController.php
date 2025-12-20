<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:' . User::class,
            'password' => ['required', Rules\Password::defaults()],
        ]);

        $code = rand(100000, 999999);
        $expiresAt = now()->addMinutes(15);

        // Store registration data in Session temporarily
        session([
            'register_data' => [
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password), // Hash it now
                'verification_code' => $code,
                'verification_code_expires_at' => $expiresAt,
            ]
        ]);

        \Illuminate\Support\Facades\Mail::to($request->email)->send(new \App\Mail\VerificationCodeMail($code, 'register'));

        return redirect(route('verification.notice', absolute: false));
    }
}
