import React, { useState, useEffect } from 'react';
import ProfileLayout from '@/Layouts/ProfileLayout';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import { Plus, MapPin, Trash2, Edit2, CheckCircle, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

export default function Address({ addresses, status }) {
    const user = usePage().props.auth.user;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

    // Search Logic
    const [searchQuery, setSearchQuery] = useState('');
    const [areas, setAreas] = useState([]);

    const { data, setData, post, put, delete: destroy, errors, processing, reset, clearErrors } = useForm({
        label: 'Rumah',
        recipient_name: user.name,
        recipient_phone: user.phone || '',
        address_line: '',
        province: '',
        city: '',
        district: '',
        postal_code: '',
        area_id: '', // Added area_id
        is_primary: false,
    });

    // Debounce Search for Areas
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchQuery.length >= 3) {
                axios.get(route('checkout.areas'), { params: { query: searchQuery } })
                    .then(response => {
                        setAreas(response.data);
                    })
                    .catch(console.error);
            } else {
                setAreas([]);
            }
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const handleAreaSelect = (area) => {
        setData(prev => ({
            ...prev,
            area_id: area.id,
            province: area.administrative_division_level_1_name || area.admin_division_level_1_name,
            city: area.administrative_division_level_2_name || area.admin_division_level_2_name,
            district: area.name,
            postal_code: String(area.postal_code), // Force string for validation
        }));
        setSearchQuery('');
        setAreas([]);
    };

    const openModal = (address = null) => {
        clearErrors();
        setSearchQuery('');
        setAreas([]);

        if (address) {
            setEditingAddress(address);
            setData({
                label: address.label,
                recipient_name: address.recipient_name,
                recipient_phone: address.recipient_phone,
                address_line: address.address_line,
                province: address.province,
                city: address.city,
                district: address.district,
                postal_code: address.postal_code,
                area_id: address.area_id || '', // Load area_id if exists
                is_primary: address.is_primary,
            });
            // Pre-fill search query with current district for visibility, but don't trigger search immediately
            // setSearchQuery(address.district); 
        } else {
            setEditingAddress(null);
            reset();
            setData({
                label: 'Rumah',
                recipient_name: user.name,
                recipient_phone: user.phone || '',
                address_line: '',
                province: '',
                city: '',
                district: '',
                postal_code: '',
                area_id: '',
                is_primary: addresses.length === 0,
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!data.area_id) {
            alert("Mohon pilih Wilayah / Kecamatan dari pencarian untuk validasi pengiriman.");
            return;
        }

        if (editingAddress) {
            post(route('profile.address.update', editingAddress.id), {
                onSuccess: () => {
                    closeModal();
                    toast.success('Alamat berhasil diperbarui');
                },
            });
        } else {
            post(route('profile.address.store'), {
                onSuccess: () => {
                    closeModal();
                    toast.success('Alamat berhasil ditambahkan');
                },
            });
        }
    };

    const handleDelete = (id) => {
        setDeleteConfirmId(id);
    };

    const confirmDelete = () => {
        if (deleteConfirmId) {
            post(route('profile.address.destroy', deleteConfirmId), {
                onSuccess: () => {
                    setDeleteConfirmId(null);
                    toast.success('Alamat berhasil dihapus');
                },
            });
        }
    };

    const handleSetPrimary = (id) => {
        router.post(route('profile.address.primary', id));
    };

    return (
        <ProfileLayout user={user} title="Alamat Saya">
            <Head title="Alamat Saya" />

            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-900">Daftar Alamat</h3>
                <button
                    onClick={() => openModal()}
                    className="inline-flex items-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-medium rounded-md shadow-sm transition-colors"
                >
                    <Plus className="w-4 h-4 mr-2" /> Tambah Alamat Baru
                </button>
            </div>


            <div className="space-y-4">
                {addresses.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        Belum ada alamat tersimpan. Silakan tambahkan alamat baru.
                    </div>
                ) : (
                    addresses.map((addr) => (
                        <div key={addr.id} className={`border rounded-lg p-4 flex flex-col md:flex-row justify-between items-start md:items-center bg-gray-50 hover:bg-white hover:shadow-sm transition-all ${!addr.area_id ? 'border-red-300 bg-red-50' : ''}`}>
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-gray-900">{addr.recipient_name}</span>
                                    <span className="text-gray-400">|</span>
                                    <span className="text-gray-600">{addr.recipient_phone}</span>
                                </div>
                                <div className="text-sm text-gray-600 max-w-xl">
                                    {addr.address_line}, {addr.district}, {addr.city}, {addr.province}, {addr.postal_code}
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="px-2 py-0.5 text-xs font-medium bg-gray-200 text-gray-600 rounded">{addr.label}</span>
                                    {addr.is_primary == 1 && (
                                        <span className="px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 rounded border border-amber-200">Utama</span>
                                    )}
                                    {!addr.area_id && (
                                        <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700 rounded border border-red-200">Perbarui Alamat</span>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 md:mt-0 flex items-center gap-3">
                                {addr.is_primary == 0 && (
                                    <button onClick={() => handleSetPrimary(addr.id)} className="px-3 py-1.5 rounded-full border border-amber-200 bg-white text-xs font-bold text-amber-900 hover:bg-amber-50 hover:border-amber-300 transition-colors shadow-sm">
                                        Atur sebagai Utama
                                    </button>
                                )}
                                <button onClick={() => openModal(addr)} className="text-amber-600 hover:text-amber-700 p-1">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(addr.id)} className="text-red-500 hover:text-red-700 p-1">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 transition-opacity" onClick={closeModal}>
                            <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                        </div>

                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
                            <form onSubmit={handleSubmit} className="p-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    {editingAddress ? 'Ubah Alamat' : 'Tambah Alamat Baru'}
                                </h3>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Nama Penerima</label>
                                            <input
                                                type="text"
                                                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm ${errors.recipient_name ? 'border-red-500' : ''}`}
                                                value={data.recipient_name}
                                                onChange={e => setData('recipient_name', e.target.value)}
                                            />
                                            {errors.recipient_name && <p className="text-red-500 text-xs mt-1">{errors.recipient_name}</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">No. Telepon</label>
                                            <input
                                                type="text"
                                                className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm ${errors.recipient_phone ? 'border-red-500' : ''}`}
                                                value={data.recipient_phone}
                                                onChange={e => setData('recipient_phone', e.target.value)}
                                            />
                                            {errors.recipient_phone && <p className="text-red-500 text-xs mt-1">{errors.recipient_phone}</p>}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Label (Rumah/Kantor)</label>
                                        <input
                                            type="text"
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm ${errors.label ? 'border-red-500' : ''}`}
                                            value={data.label}
                                            onChange={e => setData('label', e.target.value)}
                                            placeholder="Contoh: Rumah, Kantor"
                                        />
                                        {errors.label && <p className="text-red-500 text-xs mt-1">{errors.label}</p>}
                                    </div>

                                    {/* AREA SEARCH */}
                                    <div className="relative">
                                        <label className="block text-sm font-medium text-gray-700">Cari Kecamatan / Kota</label>
                                        <div className="relative mt-1">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <Search className="h-4 w-4 text-gray-400" />
                                            </div>
                                            <input
                                                type="text"
                                                className={`block w-full pl-10 border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm ${errors.area_id ? 'border-red-500' : ''}`}
                                                placeholder="Ketik minimal 3 huruf..."
                                                value={searchQuery}
                                                onChange={e => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                        {errors.area_id && <p className="text-red-500 text-xs mt-1">{errors.area_id}</p>}

                                        {/* Dropdown Results */}
                                        {areas.length > 0 && (
                                            <ul className="absolute z-60 bg-white border border-gray-200 w-full mt-1 max-h-48 overflow-y-auto shadow-xl text-sm rounded">
                                                {areas.map(area => (
                                                    <li key={area.id} onClick={() => handleAreaSelect(area)} className="px-3 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 text-left">
                                                        <span className="font-bold text-gray-900 block">{area.name}</span>
                                                        <span className="text-xs text-gray-500">{area.administrative_division_level_2_name || area.admin_division_level_2_name}, {area.administrative_division_level_1_name || area.admin_division_level_1_name}, {area.postal_code}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        {/* Selected Area Info */}
                                        {data.area_id && (
                                            <div className="mt-2 text-xs bg-amber-50 text-amber-800 p-2 rounded border border-amber-200 flex items-start gap-2">
                                                <CheckCircle className="w-4 h-4 mt-0.5 text-amber-600" />
                                                <div>
                                                    <span className="font-bold">Wilayah Terpilih:</span> <br />
                                                    {data.district}, {data.city}, {data.province}, {data.postal_code}
                                                </div>
                                            </div>
                                        )}
                                        {/* Hidden fields error display */}
                                        {(errors.province || errors.city || errors.district || errors.postal_code) && (
                                            <div className="mt-1 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">
                                                <p className="font-bold">Data wilayah tidak lengkap:</p>
                                                {errors.province && <p>- Provinsi: {errors.province}</p>}
                                                {errors.city && <p>- Kota: {errors.city}</p>}
                                                {errors.district && <p>- Kecamatan: {errors.district}</p>}
                                                {errors.postal_code && <p>- Kode Pos: {errors.postal_code}</p>}
                                            </div>
                                        )}
                                        {!data.area_id && (
                                            <div className="mt-1 text-xs text-amber-600">
                                                * Wajib cari dan pilih wilayah untuk pengiriman.
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Alamat Lengkap</label>
                                        <textarea
                                            rows="3"
                                            className={`mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm ${errors.address_line ? 'border-red-500' : ''}`}
                                            value={data.address_line}
                                            onChange={e => setData('address_line', e.target.value)}
                                            placeholder="Nama Jalan, No Rumah, RT/RW, Patokan"
                                        ></textarea>
                                        {errors.address_line && <p className="text-red-500 text-xs mt-1">{errors.address_line}</p>}
                                    </div>

                                    <div className="flex items-center">
                                        <input
                                            id="is_primary"
                                            type="checkbox"
                                            className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                                            checked={data.is_primary}
                                            onChange={e => setData('is_primary', e.target.checked)}
                                        />
                                        <label htmlFor="is_primary" className="ml-2 block text-sm text-gray-900">
                                            Jadikan Alamat Utama
                                        </label>
                                    </div>
                                </div>

                                <div className="mt-6 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing || !data.area_id}
                                        className="py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)}></div>

                    {/* Modal Content */}
                    <div className="bg-white rounded-2xl w-full max-w-sm p-6 relative z-10 shadow-2xl">
                        <div className="text-center">
                            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Trash2 className="w-7 h-7 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Alamat?</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Alamat ini akan dihapus secara permanen dan tidak dapat dikembalikan.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="flex-1 py-2.5 px-4 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    className="flex-1 py-2.5 px-4 bg-red-600 rounded-lg text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </ProfileLayout>
    );
}
