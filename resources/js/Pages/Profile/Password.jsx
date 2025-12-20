import React, { useState, useEffect } from 'react';
import ProfileLayout from '@/Layouts/ProfileLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { Lock, Eye, EyeOff, Loader2, Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function Password({ status }) {
    const user = usePage().props.auth.user;

    // UI state
    const [step, setStep] = useState(1); // 1: Request OTP, 2: Form
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [countdown, setCountdown] = useState(0);

    // Form state
    const { data, setData, post, errors, processing, reset, recentlySuccessful } = useForm({
        otp: '',
        kunci_baru: '',
        kunci_konfirmasi: '',
    });

    // Helpers
    const maskEmail = (email) => {
        if (!email) return '';
        const [name, domain] = email.split('@');
        if (!domain) return email;
        const maskedName = name.length > 2 ? name.substring(0, 1) + '***' + name.substring(name.length - 1) : name;
        return `${maskedName}@${domain}`;
    };

    // Countdown logic
    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    // Handle succes message
    useEffect(() => {
        if (recentlySuccessful) {
            toast.success('Password berhasil diperbarui!');
            reset();
            setStep(1); // Go back to start or stay? Usually back to start or profile.
        }
    }, [recentlySuccessful]);

    const sendOtp = () => {
        setSendingOtp(true);
        router.post(route('profile.password.otp'), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setStep(2);
                setCountdown(60);
                toast.success('Kode OTP terkirim ke email!');
                setSendingOtp(false);
            },
            onError: () => {
                toast.error('Gagal mengirim OTP.');
                setSendingOtp(false);
            }
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        post(route('password.update'), {
            preserveScroll: true,
            onError: () => toast.error('Gagal memperbarui. Cek inputan Anda.'),
        });
    };

    return (
        <ProfileLayout user={user} title="Ubah Password">
            <Head title="Ubah Password" />

            <div className="max-w-xl">
                {step === 1 ? (
                    /* STEP 1: Request OTP */
                    <div className="bg-white rounded-lg">
                        <div className="bg-amber-50 rounded-lg p-5 border border-amber-100 flex items-start gap-4 mb-6">
                            <div className="p-2 bg-white rounded-full border border-amber-100 shadow-sm text-amber-600">
                                <Mail className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900">Verifikasi Keamanan</h3>
                                <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                                    Demi keamanan akun Anda, mohon lakukan verifikasi identitas. Kami akan mengirimkan kode OTP ke email:
                                </p>
                                <p className="font-medium text-gray-900 mt-2 text-base">{maskEmail(user.email)}</p>
                            </div>
                        </div>

                        <button
                            onClick={sendOtp}
                            disabled={sendingOtp}
                            className="inline-flex items-center justify-center gap-2 py-2 px-6 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-md shadow-sm transition-all focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-70"
                        >
                            {sendingOtp ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" /> Mengirim...
                                </>
                            ) : (
                                <>
                                    Lanjut <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    /* STEP 2: Input OTP & Password */
                    <form onSubmit={submitPassword} className="space-y-6 animate-fade-in-up">
                        <div className="flex items-center justify-between mb-6">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-sm text-gray-500 hover:text-gray-900 flex items-center gap-1"
                            >
                                <ArrowLeft className="w-4 h-4" /> Kembali
                            </button>
                            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded">Langkah 2 dari 2</span>
                        </div>

                        <div>
                            <label htmlFor="otp" className="block text-sm font-medium text-gray-700">Kode Verifikasi (OTP)</label>
                            <div className="mt-1 flex gap-2">
                                <input
                                    id="otp"
                                    type="text"
                                    className="block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm"
                                    value={data.otp}
                                    onChange={(e) => setData('otp', e.target.value)}
                                    placeholder="Masukkan 6 digit kode dari email"
                                    maxLength={6}
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    onClick={sendOtp}
                                    disabled={countdown > 0 || sendingOtp}
                                    className="whitespace-nowrap px-3 py-2 text-xs font-medium text-amber-600 border border-amber-200 rounded hover:bg-amber-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {countdown > 0 ? `${countdown}s` : 'Kirim Ulang'}
                                </button>
                            </div>
                            {errors.otp && <div className="text-red-500 text-xs mt-1">{errors.otp}</div>}
                            <p className="text-xs text-gray-500 mt-1">Cek inbox atau folder spam email Anda.</p>
                        </div>

                        <div className="relative">
                            <label htmlFor="kunci_baru" className="block text-sm font-medium text-gray-700">Kata Sandi Baru</label>
                            <div className="relative mt-1">
                                <input
                                    id="kunci_baru"
                                    type={showPassword ? "text" : "password"}
                                    className="block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm pr-10"
                                    value={data.kunci_baru}
                                    onChange={(e) => setData('kunci_baru', e.target.value)}
                                    placeholder="Minimal 8 karakter"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.kunci_baru && <div className="text-red-500 text-xs mt-1">{errors.kunci_baru}</div>}
                        </div>

                        <div className="relative">
                            <label htmlFor="kunci_konfirmasi" className="block text-sm font-medium text-gray-700">Konfirmasi Kata Sandi Baru</label>
                            <div className="relative mt-1">
                                <input
                                    id="kunci_konfirmasi"
                                    type={showConfirmPassword ? "text" : "password"}
                                    className="block w-full border-gray-300 rounded-md shadow-sm focus:border-amber-500 focus:ring-amber-500 sm:text-sm pr-10"
                                    value={data.kunci_konfirmasi}
                                    onChange={(e) => setData('kunci_konfirmasi', e.target.value)}
                                    placeholder="Ulangi kata sandi baru"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                >
                                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.kunci_konfirmasi && <div className="text-red-500 text-xs mt-1">{errors.kunci_konfirmasi}</div>}
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Password Baru'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </ProfileLayout>
    );
}
