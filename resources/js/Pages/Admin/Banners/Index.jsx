import React, { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { TrashIcon, PhotoIcon, EyeIcon, EyeSlashIcon, PencilIcon } from '@heroicons/react/24/outline';

export default function BannersIndex({ banners }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState(null);
    const [bannerToDelete, setBannerToDelete] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        title: '',
        subtitle: '',
        badge: '',
        image: null,
        link_url: '',
        button_text: 'Pesan Sekarang',
        order: 0,
        is_active: true,
        starts_at: '',
        ends_at: '',
    });

    const openCreateModal = () => {
        setEditingBanner(null);
        reset();
        setImagePreview(null);
        clearErrors();
        setIsModalOpen(true);
    };

    const openEditModal = (banner) => {
        setEditingBanner(banner);
        setData({
            title: banner.title || '',
            subtitle: banner.subtitle || '',
            badge: banner.badge || '',
            image: null,
            link_url: banner.link_url || '',
            button_text: banner.button_text || 'Pesan Sekarang',
            order: banner.order || 0,
            is_active: banner.is_active,
            starts_at: banner.starts_at ? banner.starts_at.slice(0, 16) : '',
            ends_at: banner.ends_at ? banner.ends_at.slice(0, 16) : '',
        });
        setImagePreview(banner.image ? `/storage/${banner.image}` : null);
        clearErrors();
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
        setImagePreview(null);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('image', file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();

        formData.append('title', data.title);
        formData.append('subtitle', data.subtitle || '');
        formData.append('badge', data.badge || '');
        formData.append('link_url', data.link_url || '');
        formData.append('button_text', data.button_text || 'Pesan Sekarang');
        formData.append('order', data.order || 0);
        formData.append('is_active', data.is_active ? '1' : '0');

        if (data.starts_at) formData.append('starts_at', data.starts_at);
        if (data.ends_at) formData.append('ends_at', data.ends_at);

        if (data.image) {
            formData.append('image', data.image);
        }

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                closeModal();
            },
            onError: (errors) => {
                console.log('Errors:', errors);
            }
        };

        if (editingBanner) {
            router.post(route('admin.banners.update', editingBanner.id), formData, options);
        } else {
            router.post(route('admin.banners.store'), formData, options);
        }
    };

    const toggleActive = (banner) => {
        router.post(route('admin.banners.toggle', banner.id), {}, {
            preserveScroll: true,
        });
    };

    const confirmDelete = (banner) => {
        setBannerToDelete(banner);
    };

    const proceedDelete = () => {
        if (bannerToDelete) {
            router.post(route('admin.banners.destroy', bannerToDelete.id), {}, {
                onSuccess: () => setBannerToDelete(null),
            });
        }
    };

    return (
        <AdminLayout title="Kelola Banner">
            <Head title="Kelola Banner" />

            <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-sm text-gray-500">Total Banner</h2>
                    <p className="text-2xl font-bold text-gray-900">{banners.data?.length || 0}</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="px-6 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium flex items-center gap-2"
                >
                    <PhotoIcon className="w-5 h-5" />
                    + Tambah Banner
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {banners.data && banners.data.length > 0 ? (
                    banners.data.map((banner) => (
                        <div key={banner.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
                            {/* Image Preview */}
                            <div className="relative aspect-[16/9] bg-gray-100 overflow-hidden">
                                {banner.image ? (
                                    <img
                                        src={`/storage/${banner.image}`}
                                        alt={banner.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                        <PhotoIcon className="w-16 h-16" />
                                    </div>
                                )}
                                {/* Status Badge */}
                                <div className={`absolute top-3 right-3 px-2 py-1 rounded text-xs font-bold ${banner.is_active ? 'bg-green-500 text-white' : 'bg-gray-400 text-white'
                                    }`}>
                                    {banner.is_active ? 'Aktif' : 'Nonaktif'}
                                </div>
                                {/* Order Badge */}
                                <div className="absolute top-3 left-3 w-8 h-8 bg-black/70 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                    {banner.order}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                {banner.badge && (
                                    <span className="inline-block px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs font-medium mb-2">
                                        {banner.badge}
                                    </span>
                                )}
                                <h3 className="font-bold text-gray-900 line-clamp-1">{banner.title}</h3>
                                {banner.subtitle && (
                                    <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">{banner.subtitle}</p>
                                )}
                                {banner.link_url && (
                                    <p className="text-xs text-gray-400 mt-2 truncate">
                                        Link: {banner.link_url}
                                    </p>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="p-4 pt-0 flex gap-2">
                                <button
                                    onClick={() => toggleActive(banner)}
                                    className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition flex items-center justify-center gap-1 ${banner.is_active
                                        ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                        }`}
                                >
                                    {banner.is_active ? (
                                        <><EyeSlashIcon className="w-4 h-4" /> Nonaktifkan</>
                                    ) : (
                                        <><EyeIcon className="w-4 h-4" /> Aktifkan</>
                                    )}
                                </button>
                                <button
                                    onClick={() => openEditModal(banner)}
                                    className="px-3 py-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition"
                                >
                                    <PencilIcon className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => confirmDelete(banner)}
                                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                >
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full bg-white p-16 rounded-xl text-center border border-gray-100">
                        <PhotoIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 mb-4">Belum ada banner</p>
                        <button onClick={openCreateModal} className="text-amber-600 font-medium hover:underline">
                            + Tambah Banner Pertama
                        </button>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl my-8">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingBanner ? 'Edit Banner' : 'Tambah Banner Baru'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Gambar Banner *</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-amber-500 transition cursor-pointer">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                        id="banner-image"
                                    />
                                    <label htmlFor="banner-image" className="cursor-pointer">
                                        {imagePreview ? (
                                            <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                                        ) : (
                                            <div className="py-8">
                                                <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                                <p className="text-sm text-gray-500">Klik untuk upload gambar</p>
                                                <p className="text-xs text-gray-400 mt-1">Rekomendasi: 1920x600px atau rasio 16:9</p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                                {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Judul *</label>
                                    <input
                                        type="text"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="Fresh Bread"
                                    />
                                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                                </div>

                                {/* Subtitle */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Subjudul</label>
                                    <input
                                        type="text"
                                        value={data.subtitle}
                                        onChange={(e) => setData('subtitle', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="Made Daily"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Badge */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Badge</label>
                                    <input
                                        type="text"
                                        value={data.badge}
                                        onChange={(e) => setData('badge', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="Flash Sale"
                                    />
                                </div>

                                {/* Button Text */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Teks Tombol</label>
                                    <input
                                        type="text"
                                        value={data.button_text}
                                        onChange={(e) => setData('button_text', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="Pesan Sekarang"
                                    />
                                </div>
                            </div>

                            {/* Link URL */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Link URL</label>
                                <input
                                    type="text"
                                    value={data.link_url}
                                    onChange={(e) => setData('link_url', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                    placeholder="/products atau https://example.com"
                                />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                {/* Order */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Urutan</label>
                                    <input
                                        type="number"
                                        value={data.order}
                                        onChange={(e) => setData('order', parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        min="0"
                                    />
                                </div>

                                {/* Start Date */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mulai</label>
                                    <input
                                        type="datetime-local"
                                        value={data.starts_at}
                                        onChange={(e) => setData('starts_at', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 text-sm"
                                    />
                                </div>

                                {/* End Date */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Berakhir</label>
                                    <input
                                        type="datetime-local"
                                        value={data.ends_at}
                                        onChange={(e) => setData('ends_at', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 text-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                                </label>
                                <span className="text-sm font-medium text-gray-700">Banner Aktif</span>
                            </div>

                            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Banner'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {bannerToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <TrashIcon className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Banner?</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Apakah Anda yakin ingin menghapus banner <strong>"{bannerToDelete.title}"</strong>? Gambar juga akan dihapus.
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={() => setBannerToDelete(null)}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={proceedDelete}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                                >
                                    Ya, Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
