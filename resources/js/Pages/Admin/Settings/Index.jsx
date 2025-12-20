import React, { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { PlusIcon, PencilSquareIcon, TrashIcon, XMarkIcon, PhotoIcon } from '@heroicons/react/24/outline';
import Swal from 'sweetalert2';

export default function SettingsIndex({ settings, paymentMethods }) {
    const { data, setData, post, processing, errors } = useForm({
        site_name: settings?.site_name || '',
        site_description: settings?.site_description || '',
        logo: null,

        // Promo Section (Homepage)
        promo_badge: settings?.promo_badge || 'Exclusive Offer',
        promo_title: settings?.promo_title || 'Fresh Bread',
        promo_subtitle: settings?.promo_subtitle || 'Made Daily.',
        promo_description: settings?.promo_description || '',
        promo_button_text: settings?.promo_button_text || 'Pesan Sekarang',
        promo_image: null,

        // Contact
        contact_email: settings?.contact_email || '',
        contact_phone: settings?.contact_phone || '',
        footer_description: settings?.footer_description || '',
    });

    const [logoPreview, setLogoPreview] = useState(settings?.logo ? `/storage/${settings.logo}` : null);
    const [promoImagePreview, setPromoImagePreview] = useState(settings?.promo_image ? `/storage/${settings.promo_image}` : null);

    const [activeTab, setActiveTab] = useState('general');

    const handleFileChange = (e, field, setPreview) => {
        const file = e.target.files[0];
        if (file) {
            setData(field, file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleLogoChange = (e) => {
        handleFileChange(e, 'logo', setLogoPreview);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.settings.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const tabs = [
        { id: 'general', label: 'Umum' },
        { id: 'promo', label: 'Promo Beranda' },
        { id: 'contact', label: 'Kontak & Footer' },
        { id: 'payment', label: 'Metode Pembayaran' },
    ];

    // Payment Methods State
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [editingMethod, setEditingMethod] = useState(null);
    const [paymentImagePreview, setPaymentImagePreview] = useState(null);

    const {
        data: paymentData,
        setData: setPaymentData,
        post: postPayment,
        processing: paymentProcessing,
        errors: paymentErrors,
        reset: resetPayment,
        clearErrors: clearPaymentErrors
    } = useForm({
        name: '',
        image: null,
        account_number: '',
        account_name: '',
        is_active: true
    });

    const openPaymentModal = (method = null) => {
        clearPaymentErrors();
        if (method) {
            setEditingMethod(method);
            setPaymentData({
                name: method.name,
                image: null,
                account_number: method.account_number || '',
                account_name: method.account_name || '',
                is_active: method.is_active
            });
            setPaymentImagePreview(method.image);
        } else {
            setEditingMethod(null);
            resetPayment();
            setPaymentImagePreview(null);
            setPaymentData({
                name: '',
                image: null,
                account_number: '',
                account_name: '',
                is_active: true
            });
        }
        setIsPaymentModalOpen(true);
    };

    const closePaymentModal = () => {
        setIsPaymentModalOpen(false);
        setEditingMethod(null);
        resetPayment();
    };

    const handlePaymentImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPaymentData('image', file);
            setPaymentImagePreview(URL.createObjectURL(file));
        }
    };

    const handlePaymentSubmit = (e) => {
        e.preventDefault();

        if (editingMethod) {
            postPayment(route('admin.payment-methods.update', editingMethod.id), {
                onSuccess: () => {
                    closePaymentModal();
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil',
                        text: 'Metode pembayaran berhasil diperbarui',
                        timer: 1500,
                        showConfirmButton: false
                    });
                }
            });
        } else {
            postPayment(route('admin.payment-methods.store'), {
                onSuccess: () => {
                    closePaymentModal();
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil',
                        text: 'Metode pembayaran berhasil ditambahkan',
                        timer: 1500,
                        showConfirmButton: false
                    });
                }
            });
        }
    };

    const handlePaymentDelete = (id) => {
        Swal.fire({
            title: 'Apakah anda yakin?',
            text: "Data yang dihapus tidak dapat dikembalikan!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('admin.payment-methods.destroy', id), {}, {
                    onSuccess: () => {
                        Swal.fire(
                            'Terhapus!',
                            'Metode pembayaran berhasil dihapus.',
                            'success'
                        );
                    }
                });
            }
        });
    };

    const togglePaymentActive = (method) => {
        router.post(route('admin.payment-methods.update', method.id), {
            ...method,
            is_active: !method.is_active
        }, {
            preserveScroll: true,
            onSuccess: () => {
                const status = !method.is_active ? 'diaktifkan' : 'dinonaktifkan';
                Swal.fire({
                    icon: 'success',
                    title: 'Status Diperbarui',
                    text: `Metode pembayaran berhasil ${status}`,
                    timer: 1000,
                    showConfirmButton: false
                });
            }
        });
    };

    return (
        <AdminLayout title="Pengaturan Situs">
            <Head title="Pengaturan Situs" />

            <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Tabs Header */}
                <div className="border-b border-gray-200 bg-gray-50 px-6 pt-4">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Konfigurasi Website</h3>
                    <div className="flex space-x-6 overflow-x-auto">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id
                                    ? 'border-amber-600 text-amber-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="p-6">
                    {activeTab !== 'payment' ? (
                        <form onSubmit={handleSubmit}>
                            {/* General Tab */}
                            {activeTab === 'general' && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="flex flex-col md:flex-row gap-6 items-start">
                                        <div className="w-full md:w-1/3">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Logo Situs</label>
                                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer relative h-48">
                                                {logoPreview ? (
                                                    <img src={logoPreview} alt="Logo Preview" className="h-32 object-contain" />
                                                ) : (
                                                    <span className="text-gray-400 text-sm">Upload Logo</span>
                                                )}
                                                <input
                                                    type="file"
                                                    onChange={handleLogoChange}
                                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                                    accept="image/*"
                                                />
                                            </div>
                                            <p className="text-xs text-gray-500 mt-2 text-center">Format: PNG, JPG (Max 2MB)</p>
                                            {errors.logo && <p className="text-red-500 text-xs mt-1 text-center">{errors.logo}</p>}
                                        </div>

                                        <div className="w-full md:w-2/3 space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Situs</label>
                                                <input
                                                    type="text"
                                                    value={data.site_name}
                                                    onChange={(e) => setData('site_name', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                />
                                                {errors.site_name && <p className="text-red-500 text-xs mt-1">{errors.site_name}</p>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Singkat (Meta)</label>
                                                <textarea
                                                    value={data.site_description}
                                                    onChange={(e) => setData('site_description', e.target.value)}
                                                    rows="3"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                ></textarea>
                                                {errors.site_description && <p className="text-red-500 text-xs mt-1">{errors.site_description}</p>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Promo Beranda Tab */}
                            {activeTab === 'promo' && (
                                <div className="space-y-6 animate-fade-in">
                                    <div>
                                        <h4 className="text-base font-semibold text-gray-900 mb-4 border-b pb-2">Promo Section (Beranda)</h4>
                                        <div className="grid grid-cols-1 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Promo</label>
                                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition cursor-pointer relative h-40">
                                                    {promoImagePreview ? (
                                                        <img src={promoImagePreview} alt="Promo Preview" className="h-32 object-contain" />
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">Upload Gambar Promo (1920x800 recommended)</span>
                                                    )}
                                                    <input
                                                        type="file"
                                                        onChange={(e) => handleFileChange(e, 'promo_image', setPromoImagePreview)}
                                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                                        accept="image/*"
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Badge Text</label>
                                                    <input
                                                        type="text"
                                                        value={data.promo_badge}
                                                        onChange={(e) => setData('promo_badge', e.target.value)}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                        placeholder="Exclusive Offer"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Teks Tombol</label>
                                                    <input
                                                        type="text"
                                                        value={data.promo_button_text}
                                                        onChange={(e) => setData('promo_button_text', e.target.value)}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                        placeholder="Pesan Sekarang"
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Judul Utama</label>
                                                    <input
                                                        type="text"
                                                        value={data.promo_title}
                                                        onChange={(e) => setData('promo_title', e.target.value)}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                        placeholder="Fresh Bread"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Sub Judul (Warna Kuning)</label>
                                                    <input
                                                        type="text"
                                                        value={data.promo_subtitle}
                                                        onChange={(e) => setData('promo_subtitle', e.target.value)}
                                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                        placeholder="Made Daily."
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Promo</label>
                                                <textarea
                                                    value={data.promo_description}
                                                    onChange={(e) => setData('promo_description', e.target.value)}
                                                    rows="2"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                    placeholder="Rasakan kelembutan roti premium dengan bahan alami pilihan."
                                                ></textarea>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* About Tab */}
                            {activeTab === 'about' && (
                                <div className="space-y-6 animate-fade-in">
                                    <div>
                                        <h4 className="text-base font-semibold text-gray-900 mb-4 border-b pb-2">Halaman Tentang Kami</h4>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Section</label>
                                                <input
                                                    type="text"
                                                    value={data.about_title}
                                                    onChange={(e) => setData('about_title', e.target.value)}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                    placeholder="Cerita Kami"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Konten</label>
                                                <textarea
                                                    value={data.about_content}
                                                    onChange={(e) => setData('about_content', e.target.value)}
                                                    rows="8"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                    placeholder="Tuliskan cerita tentang bisnis Anda di sini..."
                                                ></textarea>
                                                <p className="text-xs text-gray-500 mt-1">Gunakan baris baru untuk membuat paragraf terpisah.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Contact & Footer Tab */}
                            {activeTab === 'contact' && (
                                <div className="space-y-6 animate-fade-in">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email Kontak</label>
                                            <input
                                                type="email"
                                                value={data.contact_email}
                                                onChange={(e) => setData('contact_email', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon/WhatsApp</label>
                                            <input
                                                type="text"
                                                value={data.contact_phone}
                                                onChange={(e) => setData('contact_phone', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Footer</label>
                                            <textarea
                                                value={data.footer_description}
                                                onChange={(e) => setData('footer_description', e.target.value)}
                                                rows="2"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                                placeholder="Teks singkat yang muncul di footer..."
                                            ></textarea>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end pt-6 mt-6 border-t border-gray-100">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium disabled:opacity-50 shadow-sm shadow-amber-600/20"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        // Payment Methods Tab Content
                        <div className="animate-fade-in">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h4 className="text-base font-semibold text-gray-900">Daftar Metode Pembayaran</h4>
                                    <p className="text-sm text-gray-500">Kelola bank dan e-wallet yang tersedia untuk pelanggan.</p>
                                </div>
                                <button
                                    onClick={() => openPaymentModal()}
                                    className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm text-sm font-medium"
                                >
                                    <PlusIcon className="h-5 w-5" />
                                    <span>Tambah Metode</span>
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {paymentMethods && paymentMethods.map((method) => (
                                    <div key={method.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                        <div className="p-5">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="h-28 w-48 flex items-center justify-center overflow-hidden">
                                                    {method.image ? (
                                                        <img src={method.image} alt={method.name} className="h-full w-full object-contain p-1" />
                                                    ) : (
                                                        <PhotoIcon className="h-6 w-6 text-gray-300" />
                                                    )}
                                                </div>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => openPaymentModal(method)}
                                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Edit"
                                                    >
                                                        <PencilSquareIcon className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handlePaymentDelete(method.id)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Hapus"
                                                    >
                                                        <TrashIcon className="h-5 w-5" />
                                                    </button>
                                                </div>
                                            </div>

                                            <h3 className="font-bold text-gray-800 text-lg mb-1">{method.name}</h3>

                                            {(method.account_number || method.account_name) && (
                                                <div className="text-sm text-gray-500 mb-4 space-y-0.5">
                                                    {method.account_number && <p className="font-mono">{method.account_number}</p>}
                                                    {method.account_name && <p>{method.account_name}</p>}
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                                                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${method.is_active
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {method.is_active ? 'Aktif' : 'Nonaktif'}
                                                </span>

                                                <button
                                                    onClick={() => togglePaymentActive(method)}
                                                    className={`text-xs font-medium underline ${method.is_active ? 'text-red-500 hover:text-red-600' : 'text-green-500 hover:text-green-600'
                                                        }`}
                                                >
                                                    {method.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Payment Modal */}
                {isPaymentModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in">
                            <div className="flex justify-between items-center p-6 border-b border-gray-100">
                                <h3 className="text-lg font-bold text-gray-800">
                                    {editingMethod ? 'Edit Metode Pembayaran' : 'Tambah Metode Pembayaran'}
                                </h3>
                                <button onClick={closePaymentModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>

                            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Metode</label>
                                    <input
                                        type="text"
                                        value={paymentData.name}
                                        onChange={e => setPaymentData('name', e.target.value)}
                                        className="w-full rounded-lg border-gray-300 focus:border-amber-500 focus:ring-amber-500"
                                        placeholder="Contoh: BCA, GoPay"
                                    />
                                    {paymentErrors.name && <p className="text-red-500 text-xs mt-1">{paymentErrors.name}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Logo</label>
                                    <div className="flex items-center gap-4">
                                        <div className="h-32 w-56 flex items-center justify-center overflow-hidden">
                                            {paymentImagePreview ? (
                                                <img src={paymentImagePreview} alt="Preview" className="h-full w-full object-contain" />
                                            ) : (
                                                <PhotoIcon className="h-8 w-8 text-gray-300" />
                                            )}
                                        </div>
                                        <input
                                            type="file"
                                            onChange={handlePaymentImageChange}
                                            accept="image/*"
                                            className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
                                        />
                                    </div>
                                    {paymentErrors.image && <p className="text-red-500 text-xs mt-1">{paymentErrors.image}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Rekening (Opsional)</label>
                                        <input
                                            type="text"
                                            value={paymentData.account_number}
                                            onChange={e => setPaymentData('account_number', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 focus:border-amber-500 focus:ring-amber-500"
                                            placeholder="1234567890"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Atas Nama (Opsional)</label>
                                        <input
                                            type="text"
                                            value={paymentData.account_name}
                                            onChange={e => setPaymentData('account_name', e.target.value)}
                                            className="w-full rounded-lg border-gray-300 focus:border-amber-500 focus:ring-amber-500"
                                            placeholder="PT Bakery"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        checked={paymentData.is_active}
                                        onChange={e => setPaymentData('is_active', e.target.checked)}
                                        className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                                    />
                                    <label htmlFor="is_active" className="text-sm text-gray-700">Aktifkan metode ini</label>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-4">
                                    <button
                                        type="button"
                                        onClick={closePaymentModal}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={paymentProcessing}
                                        className="px-4 py-2 text-sm font-medium text-white bg-amber-500 rounded-lg hover:bg-amber-600 disabled:opacity-50"
                                    >
                                        {paymentProcessing ? 'Menyimpan...' : (editingMethod ? 'Simpan Perubahan' : 'Tambah Metode')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
