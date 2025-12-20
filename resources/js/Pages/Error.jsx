import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function Error({ status }) {
    const { site_settings = {} } = usePage().props;

    const title = {
        503: '503: Layanan Tidak Tersedia',
        500: '500: Kesalahan Server',
        404: '404: Halaman Tidak Ditemukan',
        403: '403: Akses Ditolak',
        419: '419: Halaman Kadaluarsa',
    }[status] || 'Terjadi Kesalahan';

    const description = {
        503: 'Maaf, kami sedang melakukan pemeliharaan rutin. Silakan cek kembali beberapa saat lagi.',
        500: 'Ups, terjadi kesalahan pada server kami. Tim kami sedang memperbaikinya.',
        404: 'Maaf, halaman yang Anda cari tidak dapat ditemukan. Mungkin sudah dihapus atau alamatnya salah.',
        403: 'Maaf, Anda tidak memiliki izin untuk mengakses halaman ini.',
        419: 'Sesi Anda telah berakhir. Silakan muat ulang halaman dan coba lagi.',
    }[status] || 'Terjadi kesalahan yang tidak terduga.';

    // Extract just the text part of the title (e.g., "Halaman Tidak Ditemukan" from "404: Halaman Tidak Ditemukan")
    const titleText = title.split(': ')[1] || title;

    return (
        <Layout>
            <Head title={title} />

            {/* Hero Section - Matches Home.jsx exactly */}
            <div className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        className="w-full h-full object-cover"
                        src={site_settings?.hero_image ? `/storage/${site_settings.hero_image}` : "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-1.2.1&auto=format&fit=crop&w=1952&q=80"}
                        alt="Background"
                    />
                    {/* Overlay matching Home.jsx */}
                    <div className="absolute inset-0 bg-black/50"></div>
                </div>

                {/* Content matching Home.jsx structure */}
                <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center -mt-20">
                    {/* Main Heading (Status Code) - Matches Home Hero Title */}
                    <h1 className="text-5xl sm:text-6xl md:text-7xl font-serif font-bold text-white mb-8 leading-tight shadow-sm">
                        {status}
                    </h1>

                    {/* Subtitle (Error Message) - Matches Home Hero Description */}
                    <p className="mt-4 text-xl text-gray-200 max-w-2xl mx-auto mb-10 font-light leading-relaxed">
                        <span className="block font-medium text-2xl mb-2 text-white">{titleText}</span>
                        {description}
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            href="/"
                            className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white hover:text-black transition-all duration-300"
                        >
                            Kembali ke Beranda
                        </Link>

                        <button
                            onClick={() => window.history.back()}
                            className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white hover:text-black transition-all duration-300"
                        >
                            Halaman Sebelumnya
                        </button>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
