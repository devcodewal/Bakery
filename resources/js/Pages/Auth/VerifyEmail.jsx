import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function VerifyEmail({ status, remaining_seconds }) {
    const { data, setData, post, processing, errors } = useForm({
        code: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.verify'));
    };

    const [otp, setOtp] = React.useState(['', '', '', '', '', '']);
    const [countdown, setCountdown] = React.useState(remaining_seconds || 0); // Init from server
    const inputRefs = React.useRef([]);

    // ... (rest of OTP logic)

    const handleChange = (element, index) => {
        if (isNaN(element.value)) return false;

        const newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);

        // Focus next input
        if (element.value && index < 5) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace') {
            if (!otp[index] && index > 0) {
                inputRefs.current[index - 1].focus();
            }

            const newOtp = [...otp];
            newOtp[index] = '';
            setOtp(newOtp);
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        pastedData.split('').forEach((char, index) => {
            if (index < 6) newOtp[index] = char;
        });
        setOtp(newOtp);

        // Focus last filled input
        const lastIndex = Math.min(pastedData.length, 5);
        inputRefs.current[lastIndex].focus();
    };

    React.useEffect(() => {
        setData('code', otp.join(''));
    }, [otp]);

    // Sync with server side remaining seconds on mount/update
    React.useEffect(() => {
        if (remaining_seconds > 0) {
            setCountdown(remaining_seconds);
        }
    }, [remaining_seconds]);

    React.useEffect(() => {
        if (status === 'verification-link-sent') {
            setCountdown(300);
        }
    }, [status]);

    React.useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [countdown]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    return (
        <Layout>
            <Head title="Verifikasi Email" />

            <div className="min-h-screen flex flex-col justify-start py-12 sm:px-6 lg:px-8 bg-white">
                <div className="sm:mx-auto sm:w-full sm:max-w-md px-6">
                    <h2 className="text-center text-2xl font-serif font-bold text-gray-900 mb-1">Verifikasi Email Anda</h2>
                    <p className="text-center text-gray-500 text-xs mb-8">
                        Kami telah mengirimkan kode verifikasi 6 digit ke email Anda.
                    </p>

                    {status === 'verification-link-sent' && (
                        <div className="mb-6 font-medium text-xs text-green-600 text-center bg-green-50 p-3 rounded-2xl border border-green-100">
                            Kode verifikasi baru telah dikirim ke alamat email Anda.
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={submit}>
                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-3 pl-1 text-center">
                                Kode Verifikasi
                            </label>

                            <div className="flex gap-2 justify-center">
                                {[...Array(6)].map((_, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => (inputRefs.current[index] = el)}
                                        type="text"
                                        maxLength="1"
                                        value={otp[index]}
                                        onChange={(e) => handleChange(e.target, index)}
                                        onKeyDown={(e) => handleKeyDown(e, index)}
                                        onPaste={handlePaste}
                                        className={`w-12 h-14 text-center text-xl font-bold rounded-2xl border transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 ${otp[index]
                                            ? 'border-amber-500 bg-white text-gray-900'
                                            : 'border-gray-200 bg-gray-50 text-gray-400'
                                            }`}
                                    />
                                ))}
                            </div>

                            {errors.code && <div className="text-red-500 text-xs mt-2 text-center">{errors.code}</div>}
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-2xl shadow-lg shadow-amber-100 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Memverifikasi...' : 'Verifikasi'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-100" />
                            </div>
                            <div className="relative flex justify-center text-xs">
                                <span className="px-4 bg-white text-gray-400">Tidak menerima kode?</span>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-center">
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                disabled={countdown > 0}
                                className={`text-sm font-medium transition-colors ${countdown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-amber-600 hover:text-amber-700'}`}
                            >
                                {countdown > 0 ? `Kirim Ulang (${formatTime(countdown)})` : 'Kirim Ulang Kode'}
                            </Link>
                        </div>

                        <div className="mt-6 text-center">
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                Keluar
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
