import React, { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { TrashIcon, TagIcon, TruckIcon, ShoppingBagIcon, EyeIcon, EyeSlashIcon, PencilIcon } from '@heroicons/react/24/outline';

export default function PromosIndex({ promos, filters }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPromo, setEditingPromo] = useState(null);
    const [promoToDelete, setPromoToDelete] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '',
        name: '',
        type: 'product',
        discount_type: 'percentage',
        discount_value: '',
        min_purchase: '',
        max_discount: '',
        usage_limit: '',
        is_active: true,
        starts_at: '',
        ends_at: '',
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.promos.index'), { search }, { preserveState: true, replace: true });
    };

    const openCreateModal = () => {
        setEditingPromo(null);
        reset();
        clearErrors();
        setIsModalOpen(true);
    };

    const openEditModal = (promo) => {
        setEditingPromo(promo);
        setData({
            code: promo.code || '',
            name: promo.name || '',
            type: promo.type || 'product',
            discount_type: promo.discount_type || 'percentage',
            discount_value: promo.discount_value || '',
            min_purchase: promo.min_purchase || '',
            max_discount: promo.max_discount || '',
            usage_limit: promo.usage_limit || '',
            is_active: promo.is_active,
            starts_at: promo.starts_at ? promo.starts_at.slice(0, 16) : '',
            ends_at: promo.ends_at ? promo.ends_at.slice(0, 16) : '',
        });
        clearErrors();
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingPromo) {
            post(route('admin.promos.update', editingPromo.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('admin.promos.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const toggleActive = (promo) => {
        router.post(route('admin.promos.toggle', promo.id), {}, { preserveScroll: true });
    };

    const confirmDelete = (promo) => setPromoToDelete(promo);
    const proceedDelete = () => {
        if (promoToDelete) {
            router.post(route('admin.promos.destroy', promoToDelete.id), {}, {
                onSuccess: () => setPromoToDelete(null),
            });
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    return (
        <AdminLayout title="Kelola Promo">
            <Head title="Kelola Promo" />

            <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <form onSubmit={handleSearch} className="flex-1 max-w-md flex gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari kode atau nama promo..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                    />
                    <button type="submit" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition">
                        Cari
                    </button>
                </form>
                <button
                    onClick={openCreateModal}
                    className="px-6 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition font-medium flex items-center gap-2"
                >
                    <TagIcon className="w-5 h-5" />
                    + Tambah Promo
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Kode</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tipe</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Diskon</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Penggunaan</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {promos.data && promos.data.length > 0 ? (
                            promos.data.map((promo) => (
                                <tr key={promo.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <span className="font-mono font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded">
                                            {promo.code}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">{promo.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${promo.type === 'shipping'
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'bg-purple-100 text-purple-700'
                                            }`}>
                                            {promo.type === 'shipping' ? (
                                                <><TruckIcon className="w-3 h-3" /> Ongkir</>
                                            ) : (
                                                <><ShoppingBagIcon className="w-3 h-3" /> Produk</>
                                            )}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-gray-900">
                                            {promo.discount_type === 'percentage'
                                                ? `${promo.discount_value}%`
                                                : `Rp ${new Intl.NumberFormat('id-ID').format(promo.discount_value)}`
                                            }
                                        </span>
                                        {promo.min_purchase && (
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                Min. Rp {new Intl.NumberFormat('id-ID').format(promo.min_purchase)}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {promo.usage_count} / {promo.usage_limit || '∞'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${promo.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                            }`}>
                                            {promo.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => toggleActive(promo)}
                                                className={`p-2 rounded-lg transition ${promo.is_active
                                                    ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    : 'bg-green-100 text-green-600 hover:bg-green-200'
                                                    }`}
                                            >
                                                {promo.is_active ? <EyeSlashIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                                            </button>
                                            <button
                                                onClick={() => openEditModal(promo)}
                                                className="p-2 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition"
                                            >
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => confirmDelete(promo)}
                                                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                    <TagIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                    <p>Belum ada promo</p>
                                    <button onClick={openCreateModal} className="text-amber-600 font-medium hover:underline mt-2">
                                        + Buat Promo Pertama
                                    </button>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl my-8">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900">
                                {editingPromo ? 'Edit Promo' : 'Tambah Promo Baru'}
                            </h3>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Kode Promo *</label>
                                    <input
                                        type="text"
                                        value={data.code}
                                        onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 font-mono uppercase"
                                        placeholder="GRATISONGKIR"
                                    />
                                    {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Promo *</label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="Gratis Ongkir Weekend"
                                    />
                                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Diskon *</label>
                                    <select
                                        value={data.type}
                                        onChange={(e) => setData('type', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                    >
                                        <option value="product">Diskon Produk</option>
                                        <option value="shipping">Diskon Ongkir</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Potongan *</label>
                                    <select
                                        value={data.discount_type}
                                        onChange={(e) => setData('discount_type', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                    >
                                        <option value="percentage">Persentase (%)</option>
                                        <option value="fixed">Nominal (Rp)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nilai Diskon *
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={data.discount_value}
                                            onChange={(e) => setData('discount_value', e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                            placeholder={data.discount_type === 'percentage' ? '20' : '10000'}
                                            min="0"
                                        />
                                        <span className="absolute right-3 top-2.5 text-gray-400 text-sm">
                                            {data.discount_type === 'percentage' ? '%' : 'Rp'}
                                        </span>
                                    </div>
                                    {errors.discount_value && <p className="text-red-500 text-xs mt-1">{errors.discount_value}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Min. Belanja</label>
                                    <input
                                        type="number"
                                        value={data.min_purchase}
                                        onChange={(e) => setData('min_purchase', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="50000"
                                        min="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Maks. Diskon</label>
                                    <input
                                        type="number"
                                        value={data.max_discount}
                                        onChange={(e) => setData('max_discount', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="20000"
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Limit Penggunaan</label>
                                    <input
                                        type="number"
                                        value={data.usage_limit}
                                        onChange={(e) => setData('usage_limit', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                                        placeholder="100"
                                        min="1"
                                    />
                                    <p className="text-xs text-gray-400 mt-1">Kosongkan untuk unlimited</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Mulai</label>
                                    <input
                                        type="datetime-local"
                                        value={data.starts_at}
                                        onChange={(e) => setData('starts_at', e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500 text-sm"
                                    />
                                </div>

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

                            <div className="flex items-center gap-3 pt-2">
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) => setData('is_active', e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                                </label>
                                <span className="text-sm font-medium text-gray-700">Promo Aktif</span>
                            </div>
                        </form>
                        <div className="p-6 pt-0 flex justify-end gap-2 border-t border-gray-100 mt-4">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={processing}
                                className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Promo'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {promoToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <TrashIcon className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Promo?</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Apakah Anda yakin ingin menghapus promo <strong className="font-mono">{promoToDelete.code}</strong>?
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={() => setPromoToDelete(null)}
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
