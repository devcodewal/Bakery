import React from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <Layout>
            <Head title="Lupa Kata Sandi" />

            <div className="min-h-screen flex flex-col justify-start py-12 sm:px-6 lg:px-8 bg-white">
                <div className="sm:mx-auto sm:w-full sm:max-w-md px-6">
                    <h2 className="text-center text-2xl font-serif font-bold text-gray-900 mb-1">Lupa Kata Sandi?</h2>
                    <p className="text-center text-gray-500 text-xs mb-6">
                        Masukkan email Anda dan kami akan mengirimkan kode reset kata sandi.
                    </p>

                    {status && (
                        <div className="mb-4 font-medium text-sm text-green-600 text-center">
                            {status}
                        </div>
                    )}

                    <form className="space-y-3" onSubmit={submit}>
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-gray-700 mb-1 pl-1">
                                Alamat Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="contoh@email.com"
                                className="appearance-none block w-full px-5 py-3 border border-transparent bg-gray-50 rounded-2xl placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all"
                                required
                                autoFocus
                            />
                            {errors.email && <div className="text-red-500 text-xs mt-1 pl-1">{errors.email}</div>}
                        </div>

                        <div className="pt-1">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-2xl shadow-lg shadow-amber-100 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all duration-300"
                            >
                                {processing ? 'Memproses...' : 'Kirim Kode Reset'}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 text-center">
                        <Link
                            href={route('login')}
                            className="text-xs font-bold text-amber-700 hover:text-amber-800 transition-colors"
                        >
                            Kembali ke Halaman Masuk
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
