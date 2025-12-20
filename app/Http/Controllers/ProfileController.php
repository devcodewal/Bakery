<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $request->user()->id,
            'phone' => 'nullable|string|max:20',
            'gender' => 'nullable|string|in:Laki-laki,Perempuan,Lainnya',
            'birth_date' => 'nullable|date',
        ]);

        $request->user()->fill($request->only(['name', 'email', 'phone', 'gender', 'birth_date']));

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;

            // Generate Code
            $code = rand(100000, 999999);
            $request->user()->verification_code = $code;
            $request->user()->verification_code_expires_at = now()->addMinutes(30);
            $request->user()->save();

            // Send Email
            \Illuminate\Support\Facades\Mail::to($request->user()->email)->send(new \App\Mail\VerificationCodeMail($code, 'change_email'));

            return Redirect::route('verification.notice');
        }

        $request->user()->save();

        return Redirect::route('profile.edit')->with('status', 'Profil berhasil diperbarui.');
    }

    public function address(Request $request): Response
    {
        return Inertia::render('Profile/Address', [
            'addresses' => $request->user()->addresses()->latest()->get(),
            'status' => session('status'),
        ]);
    }

    public function storeAddress(Request $request): RedirectResponse
    {
        \Illuminate\Support\Facades\Log::info('Profile Address Store Payload:', $request->all());

        $request->validate([
            'label' => 'required|string|max:50',
            'recipient_name' => 'required|string|max:255',
            'recipient_phone' => 'required|string|max:20',
            'address_line' => 'required|string',
            'province' => 'required|string',
            'city' => 'required|string',
            'district' => 'required|string',
            'postal_code' => 'required|string',
            'area_id' => 'required|string', // Added area_id
            'is_primary' => 'boolean',
        ]);

        if ($request->is_primary) {
            $request->user()->addresses()->update(['is_primary' => false]);
        }

        $newAddress = $request->user()->addresses()->create($request->all());

        // Sync ke tabel users jika alamat baru adalah alamat utama
        if ($request->is_primary) {
            $request->user()->update([
                'address' => $newAddress->address_line,
                'province' => $newAddress->province,
                'city' => $newAddress->city,
                'district' => $newAddress->district,
                'postal_code' => $newAddress->postal_code,
            ]);
        }

        return back()->with('status', 'Alamat berhasil ditambahkan.');
    }

    public function updateAddress(Request $request, \App\Models\UserAddress $address): RedirectResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403);
        }

        $request->validate([
            'label' => 'required|string|max:50',
            'recipient_name' => 'required|string|max:255',
            'recipient_phone' => 'required|string|max:20',
            'address_line' => 'required|string',
            'province' => 'required|string',
            'city' => 'required|string',
            'district' => 'required|string',
            'postal_code' => 'required|string',
            'area_id' => 'required|string', // Added area_id
            'is_primary' => 'boolean',
        ]);

        if ($request->is_primary) {
            $request->user()->addresses()->where('id', '!=', $address->id)->update(['is_primary' => false]);
        }

        // Use only() to ensure we only update fillable fields
        $address->update($request->only([
            'label',
            'recipient_name',
            'recipient_phone',
            'address_line',
            'province',
            'city',
            'district',
            'postal_code',
            'area_id',
            'is_primary'
        ]));

        // Sync ke tabel users jika alamat ini adalah alamat utama
        $address->refresh();
        if ($address->is_primary) {
            $request->user()->update([
                'address' => $address->address_line,
                'province' => $address->province,
                'city' => $address->city,
                'district' => $address->district,
                'postal_code' => $address->postal_code,
            ]);
        }

        \Illuminate\Support\Facades\Log::info('Address Updated:', $address->toArray());

        return back()->with('status', 'Alamat berhasil diperbarui.');
    }

    public function destroyAddress(Request $request, \App\Models\UserAddress $address): RedirectResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403);
        }

        $address->delete();

        return back()->with('status', 'Alamat berhasil dihapus.');
    }

    public function setPrimaryAddress(Request $request, \App\Models\UserAddress $address): RedirectResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403);
        }

        $request->user()->addresses()->update(['is_primary' => false]);
        $address->update(['is_primary' => true]);

        // Sync alamat utama ke tabel users
        $request->user()->update([
            'address' => $address->address_line,
            'province' => $address->province,
            'city' => $address->city,
            'district' => $address->district,
            'postal_code' => $address->postal_code,
        ]);

        return back()->with('status', 'Alamat utama berhasil diatur.');
    }

    public function password(Request $request): Response
    {
        return Inertia::render('Profile/Password', [
            'status' => session('status'),
        ]);
    }

    /**
     * Update the user's password.
     */
    public function sendOtp(Request $request): RedirectResponse
    {
        $user = $request->user();
        $code = rand(100000, 999999);
        $user->verification_code = $code;
        $user->verification_code_expires_at = now()->addMinutes(15);
        $user->save();

        \Illuminate\Support\Facades\Mail::to($user->email)->send(new \App\Mail\VerificationCodeMail($code, 'change_contact'));

        return back()->with('status', 'Kode verifikasi telah dikirim ke email Anda.');
    }

    public function sendPasswordOtp(Request $request): RedirectResponse
    {
        $user = $request->user();
        $code = rand(100000, 999999);
        $user->verification_code = $code;
        $user->verification_code_expires_at = now()->addMinutes(10);
        $user->save();

        \Illuminate\Support\Facades\Mail::to($user->email)->send(new \App\Mail\VerificationCodeMail($code, 'change_password'));

        return back()->with('status', 'Kode OTP Ganti Password telah dikirim.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'otp' => ['required', 'string', 'size:6'],
            'kunci_baru' => ['required', 'min:8'],
            'kunci_konfirmasi' => ['required', 'same:kunci_baru'],
        ]);

        $user = $request->user();

        if (
            strval($user->verification_code) !== $validated['otp'] ||
            now()->gt($user->verification_code_expires_at)
        ) {
            return back()->withErrors(['otp' => 'Kode verifikasi salah atau kadaluarsa.']);
        }

        $user->update([
            'password' => Hash::make($validated['kunci_baru']),
            'verification_code' => null, // Clear code after use
            'verification_code_expires_at' => null,
        ]);

        return back()->with('status', 'Kata sandi berhasil diperbarui.');
    }

    public function updateContact(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:email,phone'],
            'value' => ['required', 'string', 'max:255'],
            'otp' => ['required', 'string', 'size:6'],
        ]);

        if ($validated['type'] === 'email') {
            $request->validate(['value' => ['email', \Illuminate\Validation\Rule::unique('users', 'email')->ignore($request->user()->id)]]);
        } else {
            $request->validate(['value' => ['numeric', \Illuminate\Validation\Rule::unique('users', 'phone')->ignore($request->user()->id)]]);
        }

        $user = $request->user();

        if (
            strval($user->verification_code) !== $validated['otp'] ||
            now()->gt($user->verification_code_expires_at)
        ) {
            return back()->withErrors(['otp' => 'Kode verifikasi salah atau kadaluarsa.']);
        }

        // Update email/phone and clear verification code
        $user->forceFill([
            $validated['type'] => $validated['value'],
            'verification_code' => null,
            'verification_code_expires_at' => null,
        ]);

        // If email changed, mark it as verified immediately (OTP already verified identity)
        if ($validated['type'] === 'email') {
            $user->email_verified_at = now();
        }

        $user->save();

        return back()->with('status', ucfirst($validated['type']) . ' berhasil diperbarui.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
