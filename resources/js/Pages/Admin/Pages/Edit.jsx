import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Edit({ page }) {
    const isEditing = !!page;

    const { data, setData, post, put, processing, errors } = useForm({
        slug: page?.slug || '',
        title: page?.title || '',
        content: page?.content || '',
        is_active: page?.is_active ?? true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditing) {
            post(`/admin/halaman/${page.id}/update`);
        } else {
            post('/admin/halaman');
        }
    };

    return (
        <AdminLayout>
            <Head title={isEditing ? `Edit: ${page.title}` : 'Tambah Halaman'} />

            <div className="p-6">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-6">
                        <Link
                            href="/admin/halaman"
                            className="text-gray-600 hover:text-gray-900 text-sm flex items-center gap-1"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Kembali
                        </Link>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h1 className="text-xl font-bold text-gray-900 mb-6">
                            {isEditing ? 'Edit Halaman' : 'Tambah Halaman Baru'}
                        </h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Slug */}
                            {!isEditing && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Slug (URL)
                                    </label>
                                    <div className="flex items-center">
                                        <span className="text-gray-500 text-sm mr-2">/halaman/</span>
                                        <input
                                            type="text"
                                            value={data.slug}
                                            onChange={(e) => setData('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                                            className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                            placeholder="faq"
                                        />
                                    </div>
                                    {errors.slug && <p className="text-red-500 text-sm mt-1">{errors.slug}</p>}
                                    <p className="text-gray-500 text-xs mt-1">Contoh: faq, privacy-policy, terms</p>
                                </div>
                            )}

                            {/* Title */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Judul Halaman
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                                    placeholder="Frequently Asked Questions"
                                />
                                {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                            </div>

                            {/* Content */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Konten (HTML)
                                </label>
                                <textarea
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    rows={15}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent font-mono text-sm"
                                    placeholder="<h2>Bagaimana cara order?</h2><p>Anda bisa order melalui...</p>"
                                />
                                {errors.content && <p className="text-red-500 text-sm mt-1">{errors.content}</p>}
                                <p className="text-gray-500 text-xs mt-1">Mendukung HTML: h2, h3, p, ul, ol, li, strong, em, a</p>
                            </div>

                            {/* Active */}
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={data.is_active}
                                    onChange={(e) => setData('is_active', e.target.checked)}
                                    className="w-4 h-4 text-amber-500 border-gray-300 rounded focus:ring-amber-500"
                                />
                                <label htmlFor="is_active" className="text-sm text-gray-700">
                                    Aktif (tampilkan di website)
                                </label>
                            </div>

                            {/* Submit */}
                            <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2.5 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 disabled:opacity-50 transition-colors"
                                >
                                    {processing ? 'Menyimpan...' : (isEditing ? 'Simpan Perubahan' : 'Buat Halaman')}
                                </button>
                                <Link
                                    href="/admin/halaman"
                                    className="px-6 py-2.5 text-gray-600 hover:text-gray-900"
                                >
                                    Batal
                                </Link>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
