import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function Show({ page }) {
    return (
        <Layout>
            <Head title={page.title} />

            <div className="bg-white min-h-screen">
                {/* Header */}
                <div className="bg-gray-50 border-b border-gray-100">
                    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">
                            {page.title}
                        </h1>
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
                    <div
                        className="prose prose-gray max-w-none prose-headings:font-bold prose-a:text-amber-600 prose-strong:text-gray-900 text-justify"
                        dangerouslySetInnerHTML={{ __html: page.content }}
                    />
                </div>

                {/* Back Link */}
                <div className="max-w-4xl mx-auto px-4 pb-12">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>
        </Layout>
    );
}
