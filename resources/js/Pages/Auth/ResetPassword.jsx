import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import { EyeIcon, EyeSlashIcon, LockClosedIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import Layout from '@/Layouts/Layout';
import OtpInput from '@/Components/OtpInput';

export default function ResetPassword({ email, status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: email,
        code: '',
        password: '',
        password_confirmation: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        post(route('password.reset.update'));
    };

    return (
        <Layout>
            <Head title="Reset Kata Sandi" />

            <div className="min-h-screen flex flex-col justify-start py-12 pb-32 sm:px-6 lg:px-8 bg-white">
                <div className="sm:mx-auto sm:w-full sm:max-w-md px-6">


                    <h2 className="text-center text-2xl font-serif font-bold text-gray-900 mb-1">Buat Kata Sandi Baru</h2>
                    <p className="text-center text-gray-500 text-xs mb-4">
                        Amankan akun Anda dengan kata sandi baru yang kuat.
                    </p>

                    {status && (
                        <div className="mb-4 flex items-center gap-2 bg-green-50 p-2.5 rounded-xl border border-green-100">
                            <CheckCircleIcon className="w-4 h-4 text-green-600 flex-shrink-0" />
                            <p className="font-medium text-xs text-green-700">Kode telah dikirim ke email Anda.</p>
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={submit}>


                        {/* OTP Input */}
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-3 pl-1 text-center uppercase tracking-wide">
                                Kode Verifikasi (6 Digit)
                            </label>
                            <OtpInput
                                length={6}
                                value={data.code}
                                onChange={(val) => setData('code', val)}
                            />
                            {errors.code && <div className="text-red-500 text-xs mt-2 text-center">{errors.code}</div>}
                        </div>

                        {/* Password Inputs */}
                        <div className="space-y-4 pt-2">
                            <div>
                                <label htmlFor="password" className="block text-xs font-medium text-gray-700 mb-1 pl-1">
                                    Kata Sandi Baru
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        className="appearance-none block w-full px-5 py-3.5 border border-gray-200 bg-gray-50 rounded-2xl placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all pr-12"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Minimal 8 karakter"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center z-10 text-gray-400 hover:text-amber-600 focus:outline-none transition-colors"
                                    >
                                        {showPassword ? (
                                            <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                                        ) : (
                                            <EyeIcon className="h-5 w-5" aria-hidden="true" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && <div className="text-red-500 text-xs mt-1 pl-1">{errors.password}</div>}
                            </div>

                            <div>
                                <label htmlFor="password_confirmation" className="block text-xs font-medium text-gray-700 mb-1 pl-1">
                                    Konfirmasi Kata Sandi
                                </label>
                                <div className="relative">
                                    <input
                                        id="password_confirmation"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="password_confirmation"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                        className="appearance-none block w-full px-5 py-3.5 border border-gray-200 bg-gray-50 rounded-2xl placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all pr-12"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Ketik ulang kata sandi"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute inset-y-0 right-0 pr-4 flex items-center z-10 text-gray-400 hover:text-amber-600 focus:outline-none transition-colors"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeSlashIcon className="h-5 w-5" aria-hidden="true" />
                                        ) : (
                                            <EyeIcon className="h-5 w-5" aria-hidden="true" />
                                        )}
                                    </button>
                                </div>
                                {errors.password_confirmation && <div className="text-red-500 text-xs mt-1 pl-1">{errors.password_confirmation}</div>}
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-2xl shadow-lg shadow-amber-100 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all duration-300 transform active:scale-[0.98]"
                            >
                                {processing ? 'Memverifikasi...' : 'Reset Kata Sandi'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
