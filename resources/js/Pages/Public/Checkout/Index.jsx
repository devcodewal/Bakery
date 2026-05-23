import React, { useState, useEffect } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import axios from 'axios';
import { ChevronRightIcon, XMarkIcon, MapPinIcon, PencilIcon, PlusIcon, CheckCircleIcon, TagIcon } from '@heroicons/react/24/outline';

export default function Index({ cartItems, subtotal, user, flash, userAddresses = [] }) {
    const [areas, setAreas] = useState([]);
    const [selectedArea, setSelectedArea] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [shippingOptions, setShippingOptions] = useState([]);
    const [selectedShipping, setSelectedShipping] = useState(null);
    const [grandTotal, setGrandTotal] = useState(subtotal);
    const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

    const [addressModalView, setAddressModalView] = useState('LIST');

    const [toast, setToast] = useState(null);

    const [promoCode, setPromoCode] = useState('');
    const [promoLoading, setPromoLoading] = useState(false);
    const [appliedPromo, setAppliedPromo] = useState(null);
    const [promoDiscount, setPromoDiscount] = useState(0);
    const [promoError, setPromoError] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        name: user?.name || '',
        phone: user?.phone || '',
        address: '',
        area_id: '',
        area_name: '',
        courier: '',
        shipping_cost: 0,
        payment_method: '',
        notes: '',
        cart_item_ids: cartItems.map(item => item.id),
        promo_code: '',
    });

    const { data: newAddress, setData: setNewAddress, post: postAddress, processing: processingAddress, errors: addressErrors, reset: resetAddress } = useForm({
        label: 'Rumah',
        recipient_name: user?.name || '',
        recipient_phone: user?.phone || '',
        address_line: '',
        province: '',
        city: '',
        district: '',
        postal_code: '',
        area_id: '',
        is_primary: false
    });

    const isAddressComplete = !!data.area_id;

    useEffect(() => {
        if (userAddresses.length > 0 && !data.area_id) {
            const validAddresses = userAddresses.filter(a => a.area_id);
            if (validAddresses.length > 0) {
                const primary = validAddresses.find(a => a.is_primary) || validAddresses[0];
                selectAddress(primary);
            }
        }
    }, [userAddresses]);


    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchQuery.length >= 3) {
                axios.get(route('checkout.areas'), { params: { query: searchQuery } })
                    .then(response => {
                        setAreas(response.data);
                    });
            }
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    useEffect(() => {
        const total = subtotal + (data.shipping_cost || 0) - promoDiscount;
        setGrandTotal(Math.max(0, total));
    }, [subtotal, data.shipping_cost, promoDiscount]);

    useEffect(() => {
        if (toast) {
            const timer = setTimeout(() => setToast(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [toast]);

    useEffect(() => {
        if (flash?.success) showToast(flash.success, 'success');
        if (flash?.error) showToast(flash.error, 'error');
    }, [flash]);

    useEffect(() => {
        if (flash?.snap_token && window.snap) {
            window.snap.pay(flash.snap_token, {
                onSuccess: () => { showToast("Pembayaran Berhasil!", 'success'); window.location.href = '/pesanan'; },
                onPending: () => { showToast("Menunggu Pembayaran!", 'success'); window.location.href = '/pesanan'; },
                onError: () => { showToast("Pembayaran Gagal!", 'error'); },
                onClose: () => { showToast('Anda menutup popup tanpa menyelesaikan pembayaran', 'error'); }
            });
        }
    }, [flash]);

    const showToast = (message, type = 'error') => {
        setToast({ message, type });
    };

    const handleAreaSelectForNewAddress = (area) => {
        setNewAddress(val => ({
            ...val,
            area_id: area.id,
            province: area.administrative_division_level_1_name || area.admin_division_level_1_name,
            city: area.administrative_division_level_2_name || area.admin_division_level_2_name,
            district: area.name,
            postal_code: String(area.postal_code),
        }));
        setSearchQuery(area.name);
        setAreas([]);
    };

    const submitNewAddress = (e) => {
        e.preventDefault();
        postAddress(route('checkout.address.store'), {
            onSuccess: () => {
                resetAddress();
                setAddressModalView('LIST');
                setData(d => ({ ...d, area_id: '' }));
                setSearchQuery('');
                showToast("Alamat baru berhasil disimpan.", 'success');
            },
            onError: () => showToast("Gagal menyimpan alamat. Periksa inputan.", 'error')
        });
    };

    const selectAddress = (addr) => {
        if (!addr.area_id) {
            alert("Alamat ini tidak memiliki data wilayah yang lengkap. Mohon buat alamat baru.");
            return;
        }

        const fullAddr = `${addr.address_line}, ${addr.district}, ${addr.city}, ${addr.province}, ${addr.postal_code}`;

        setData(values => ({
            ...values,
            name: addr.recipient_name,
            phone: addr.recipient_phone,
            address: fullAddr,
            area_id: addr.area_id,
            area_name: addr.district
        }));

        setShippingOptions([]);
        setSelectedShipping(null);
        setData('shipping_cost', 0);
        setData('courier', '');

        axios.post(route('checkout.shipping'), {
            area_id: addr.area_id,
            cart_item_ids: data.cart_item_ids,
        })
            .then(response => {
                setShippingOptions(response.data);
                showToast("Lokasi pengiriman diperbarui.", 'success');
            })
            .catch(() => {
                showToast("Gagal cek wilayah pengiriman.", 'error');
            });

        setIsAddressModalOpen(false);
    };

    const handleShippingSelect = (option) => {
        setSelectedShipping(option);
        setData(data => ({
            ...data,
            courier: option.courier_name + ' - ' + option.courier_service_name,
            shipping_cost: option.price
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!isAddressComplete) return showToast("Mohon lengkapi Alamat Pengiriman.", 'error');
        if (!data.courier) return showToast("Mohon pilih Kurir Pengiriman.", 'error');

        post(route('checkout.store'), {
            preserveScroll: true,
        });
    };

    const applyPromo = async () => {
        if (!promoCode.trim()) {
            setPromoError('Masukkan kode promo');
            return;
        }

        setPromoLoading(true);
        setPromoError('');

        try {
            const response = await axios.post(route('checkout.promo'), {
                code: promoCode.toUpperCase(),
                subtotal: subtotal,
                shipping_cost: data.shipping_cost || 0,
            });

            if (response.data.valid) {
                setAppliedPromo(response.data.promo);
                setPromoDiscount(Math.round(response.data.discount));
                setData('promo_code', response.data.promo.code);
                showToast(response.data.message, 'success');
            } else {
                setPromoError(response.data.message);
                setAppliedPromo(null);
                setPromoDiscount(0);
                setData('promo_code', '');
            }
        } catch (error) {
            setPromoError('Gagal memvalidasi promo');
            setAppliedPromo(null);
            setPromoDiscount(0);
            setData('promo_code', '');
        } finally {
            setPromoLoading(false);
        }
    };

    const removePromo = () => {
        setAppliedPromo(null);
        setPromoDiscount(0);
        setPromoCode('');
        setPromoError('');
        setData('promo_code', '');
    };

    const openAddressModal = () => {
        setAddressModalView(userAddresses.length > 0 ? 'LIST' : 'FORM');
        setIsAddressModalOpen(true);
    }

    const openShippingModal = () => {
        if (shippingOptions.length === 0) {
            if (!data.area_id) {
                showToast("Mohon set Alamat & Wilayah dulu.", "error");
                openAddressModal();
            } else {
                showToast("Sedang memuat atau tidak ada layanan pengiriman.", "error");
            }
        } else {
            setIsShippingModalOpen(true);
        }
    };

    return (
        <Layout showBottomNav={false}>
            <Head title="Checkout">
                <link rel="canonical" href={window.location.href} />
                <meta property="og:url" content={window.location.href} />
            </Head>

            {toast && (
                <div className="fixed top-20 left-0 right-0 z-[60] flex justify-center animate-fade-in-down">
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg bg-white text-gray-900 border border-gray-200">
                        {toast.type === 'error' ? (
                            <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                        ) : (
                            <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        )}
                        <span className="text-sm font-medium">{toast.message}</span>
                    </div>
                </div>
            )}

            <div className="bg-gray-100 min-h-screen pb-32 font-sans text-dark">

                <div className="bg-white sticky top-0 z-20 px-4 py-3 shadow-sm flex items-center gap-4">
                    <Link href="/keranjang" className="text-dark hover:text-primary">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    </Link>
                    <h1 className="text-lg font-bold text-dark">Checkout</h1>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="bg-white mt-3 relative overflow-hidden group cursor-pointer" onClick={openAddressModal}>
                        <div className="p-4">
                            <div className="flex items-start gap-3">
                                <MapPinIcon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <h3 className="text-sm font-bold text-dark">Alamat Pengiriman</h3>
                                        <span className="text-xs text-gray-600 font-medium">Ubah</span>
                                    </div>

                                    {isAddressComplete ? (
                                        <div className="text-sm text-gray-800">
                                            <div className="font-bold mb-0.5">{data.name} <span className="font-normal text-gray-500">| {data.phone}</span></div>
                                            <p className="line-clamp-2 leading-snug text-gray-600">
                                                {data.address}
                                            </p>
                                            <p className="text-xs text-primary mt-1 font-medium bg-primary/5 inline-block px-1 rounded border border-primary/20">
                                                {data.area_name || selectedArea?.name || 'Kecamatan Terpilih'}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-start gap-2">
                                            <div className="text-sm text-gray-400 italic py-1">
                                                {userAddresses.length > 0 ? "Silakan pilih alamat yang sudah disimpan." : "Mohon atur alamat pengiriman Anda untuk melanjutkan."}
                                            </div>
                                            {userAddresses.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); openAddressModal(); }}
                                                    className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded shadow-sm hover:bg-black z-10 relative"
                                                >
                                                    Pilih Alamat Tersimpan
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <ChevronRightIcon className="w-5 h-5 text-gray-300 self-center" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white mt-3">
                        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                            <span className="font-bold text-sm">Nusantara Bread Atelier</span>
                        </div>
                        <div className="divide-y divide-gray-50">
                            {cartItems.map((item) => (
                                <div key={item.id} className="p-4 flex gap-3 bg-gray-50/30">
                                    <div className="w-16 h-16 bg-gray-100 rounded border border-gray-200 flex-shrink-0">
                                        <img src={item.product.image ? `/storage/${item.product.image}` : `https://placehold.co/100x100`} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-medium line-clamp-1">{item.product.name}</h4>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-xs text-gray-500">x{item.quantity}</span>
                                            <span className="text-sm font-medium">Rp{new Intl.NumberFormat('id-ID').format(item.product.price * item.quantity)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="px-4 py-4 border-t border-gray-100">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-sm font-bold text-gray-900">Opsi Pengiriman</span>
                            </div>

                            <div
                                onClick={openShippingModal}
                                className="flex justify-between items-center p-3 rounded border border-gray-200 bg-white cursor-pointer hover:bg-gray-50 transition-colors"
                            >
                                {selectedShipping ? (
                                    <div className="flex-1">
                                        <div className="text-sm font-bold text-dark">{selectedShipping.courier_name} <span className="font-normal text-gray-500">- {selectedShipping.courier_service_name}</span></div>
                                        <div className="text-xs text-gray-500 mt-0.5">Estimasi: {selectedShipping.duration}</div>
                                        <div className="text-sm font-bold text-gray-900 mt-1">Rp{new Intl.NumberFormat('id-ID').format(selectedShipping.price)}</div>
                                    </div>
                                ) : (
                                    <div className="flex-1 text-sm text-gray-500">
                                        {shippingOptions.length > 0 ? "Pilih layanan pengiriman" : (data.area_id ? "Pilih opsi pengiriman..." : "Isi alamat dulu")}
                                    </div>
                                )}
                                <div className="ml-3 text-gray-400">
                                    <ChevronRightIcon className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white mt-3 px-4 py-4">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-sm font-bold text-dark flex items-center gap-2">
                                <TagIcon className="w-4 h-4 text-amber-500" />
                                Kode Promo
                            </span>
                        </div>

                        {appliedPromo ? (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                                            {appliedPromo.code}
                                        </span>
                                        <span className="text-sm text-amber-700">{appliedPromo.name}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={removePromo}
                                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                                    >
                                        Hapus
                                    </button>
                                </div>
                                <div className="mt-2 text-sm text-amber-600">
                                    <span className="font-medium">Diskon {appliedPromo.type_label}:</span> -{appliedPromo.discount_label}
                                </div>
                                <div className="mt-1 text-sm font-bold text-amber-700">
                                    Hemat Rp{new Intl.NumberFormat('id-ID').format(Math.round(promoDiscount))}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setPromoError(''); }}
                                        placeholder="Masukkan kode promo"
                                        className="flex-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm font-mono uppercase focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={applyPromo}
                                        disabled={promoLoading}
                                        className="px-5 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-black disabled:opacity-50 transition"
                                    >
                                        {promoLoading ? '...' : 'Pakai'}
                                    </button>
                                </div>
                                {promoError && (
                                    <p className="text-red-500 text-xs mt-2">{promoError}</p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="bg-white mt-3 px-4 py-4 space-y-2 pb-6">
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Subtotal Produk</span>
                            <span>Rp{new Intl.NumberFormat('id-ID').format(subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Total Ongkos Kirim</span>
                            <span>Rp{new Intl.NumberFormat('id-ID').format(data.shipping_cost)}</span>
                        </div>
                        {promoDiscount > 0 && (
                            <div className="flex justify-between text-xs text-amber-600 font-medium">
                                <span>Diskon Promo</span>
                                <span>-Rp{new Intl.NumberFormat('id-ID').format(Math.round(promoDiscount))}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-base font-bold text-dark pt-2 mt-2 border-t border-gray-100">
                            <span>Total Pembayaran</span>
                            <span className="text-gray-900">Rp{new Intl.NumberFormat('id-ID').format(grandTotal)}</span>
                        </div>
                    </div>

                    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 flex justify-end items-center gap-4">
                        <div className="text-right">
                            <p className="text-xs text-gray-500">Total Pembayaran</p>
                            <p className="text-lg font-bold text-gray-900">Rp{new Intl.NumberFormat('id-ID').format(grandTotal)}</p>
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-gray-900 text-white font-bold text-sm px-8 py-3 rounded-full shadow hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors active:scale-95"
                        >
                            {processing ? 'Memproses...' : 'Buat Pesanan'}
                        </button>
                    </div>

                </form>
            </div >

            {
                isAddressModalOpen && (
                    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
                        <div className="bg-white w-full max-w-lg sm:rounded-2xl rounded-t-2xl h-[85vh] flex flex-col overflow-hidden">

                            {addressModalView === 'LIST' ? (
                                <>
                                    <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
                                        <h3 className="text-lg font-bold text-dark">Pilih Alamat</h3>
                                        <button onClick={() => setIsAddressModalOpen(false)}><XMarkIcon className="w-6 h-6 text-gray-400" /></button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto custom-scrollbar bg-gray-50">
                                        {userAddresses.length > 0 ? (
                                            <div className="divide-y divide-gray-100">
                                                {userAddresses.map((addr) => {
                                                    const isValid = !!addr.area_id;

                                                    return (
                                                        <div
                                                            key={addr.id}
                                                            onClick={() => selectAddress(addr)}
                                                            className={`p-4 bg-white cursor-pointer hover:bg-gray-50 transition-colors ${data.area_id == addr.area_id ? 'bg-orange-50' : ''} ${!isValid ? 'opacity-60 bg-gray-50' : ''}`}
                                                        >
                                                            <div className="flex gap-3">
                                                                <div className="pt-1">
                                                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${data.area_id == addr.area_id ? 'border-primary' : 'border-gray-300'}`}>
                                                                        {data.area_id == addr.area_id && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                                                                    </div>
                                                                </div>
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className="font-bold text-dark text-sm">{addr.recipient_name}</span>
                                                                        <span className="text-gray-500 text-sm">| {addr.recipient_phone}</span>
                                                                        {!isValid && <span className="text-[10px] bg-red-100 text-red-600 px-1 rounded font-bold border border-red-200">Perbarui Alamat</span>}
                                                                    </div>
                                                                    <p className="text-sm text-gray-600 leading-snug mb-1">{addr.address_line}</p>
                                                                    <p className="text-xs text-gray-500">{addr.district}, {addr.city}, {addr.province}, {addr.postal_code}</p>
                                                                    <div className="flex items-center gap-2 mt-2">
                                                                        {addr.is_primary && <span className="text-[10px] font-bold text-primary border border-primary px-1 rounded">Utama</span>}
                                                                        <span className="text-[10px] font-bold text-gray-500 border border-gray-300 px-1 rounded">{addr.label}</span>
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => { e.stopPropagation();  }}
                                                                    className="text-primary text-xs font-bold self-start mt-1"
                                                                >
                                                                    Ubah
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                                    <MapPinIcon className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <p className="text-gray-500 text-sm">Belum ada alamat tersimpan.</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="px-5 py-3 border-t border-gray-100 bg-white">
                                        <button
                                            onClick={() => setAddressModalView('FORM')}
                                            className="w-full py-3 border border-dashed border-primary text-primary font-bold rounded flex items-center justify-center gap-2 hover:bg-orange-50"
                                        >
                                            <PlusIcon className="w-5 h-5" />
                                            Tambah Alamat Baru
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3 bg-white sticky top-0">
                                        <button onClick={() => setAddressModalView('LIST')}><div className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"><ChevronRightIcon className="w-5 h-5 text-dark rotate-180" /></div></button>
                                        <h3 className="text-lg font-bold text-dark">Alamat Baru</h3>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-gray-50">
                                        <div className="space-y-4">
                                            <div className="flex gap-4">
                                                <div className="flex-1">
                                                    <label className="block text-xs font-bold text-gray-500 mb-1">Nama Penerima</label>
                                                    <input
                                                        type="text"
                                                        value={newAddress.recipient_name}
                                                        onChange={e => setNewAddress('recipient_name', e.target.value)}
                                                        className="w-full text-sm p-3 border border-gray-200 rounded focus:border-primary focus:ring-1 focus:ring-primary"
                                                        placeholder="Nama Lengkap"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="block text-xs font-bold text-gray-500 mb-1">No. Handphone</label>
                                                    <input
                                                        type="tel"
                                                        value={newAddress.recipient_phone}
                                                        onChange={e => setNewAddress('recipient_phone', e.target.value)}
                                                        className="w-full text-sm p-3 border border-gray-200 rounded focus:border-primary focus:ring-1 focus:ring-primary"
                                                        placeholder="08xxxxxxxx"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Label Alamat</label>
                                                <div className="flex gap-2">
                                                    {['Rumah', 'Kantor'].map(l => (
                                                        <button
                                                            key={l}
                                                            type="button"
                                                            onClick={() => setNewAddress('label', l)}
                                                            className={`px-4 py-1.5 text-xs font-bold rounded border ${newAddress.label === l ? 'bg-primary text-white border-primary' : 'bg-white text-gray-500 border-gray-200'}`}
                                                        >
                                                            {l}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Provinsi, Kota, Kecamatan (Cari)</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        value={searchQuery}
                                                        onChange={e => setSearchQuery(e.target.value)}
                                                        className="w-full text-sm p-3 border border-gray-200 rounded focus:border-primary focus:ring-1 focus:ring-primary"
                                                        placeholder="Ketik minimal 3 huruf..."
                                                    />
                                                    {areas.length > 0 && (
                                                        <ul className="absolute z-20 bg-white border border-gray-200 w-full mt-1 max-h-48 overflow-y-auto shadow-xl text-sm rounded">
                                                            {areas.map(area => (
                                                                <li key={area.id} onClick={() => handleAreaSelectForNewAddress(area)} className="px-3 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50">
                                                                    <span className="font-bold text-dark block">{area.name}</span>
                                                                    <span className="text-xs text-gray-500">{area.administrative_division_level_2_name}, {area.administrative_division_level_1_name}, {area.postal_code}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                                {newAddress.area_id && (
                                                    <div className="mt-2 text-xs bg-green-50 text-green-700 p-2 rounded border border-green-100 flex items-start gap-2">
                                                        <CheckCircleIcon className="w-4 h-4 mt-0.5" />
                                                        <div>
                                                            <span className="font-bold">Terpilih:</span> {newAddress.district}, {newAddress.city}, {newAddress.province}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Alamat Lengkap</label>
                                                <textarea
                                                    rows="3"
                                                    value={newAddress.address_line}
                                                    onChange={e => setNewAddress('address_line', e.target.value)}
                                                    className="w-full text-sm p-3 border border-gray-200 rounded focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                                                    placeholder="Nama Jalan, Gedung, No. Rumah, RT/RW, Patokan"
                                                ></textarea>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    id="is_primary"
                                                    checked={newAddress.is_primary}
                                                    onChange={e => setNewAddress('is_primary', e.target.checked)}
                                                    className="rounded text-primary focus:ring-primary border-gray-300"
                                                />
                                                <label htmlFor="is_primary" className="text-sm text-gray-700">Jadikan Alamat Utama</label>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-5 py-3 border-t border-gray-100 bg-white">
                                        <button
                                            onClick={submitNewAddress}
                                            disabled={processingAddress || !newAddress.area_id}
                                            className="w-full py-3 bg-primary text-white font-bold rounded shadow hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {processingAddress ? 'Menyimpan...' : 'Simpan Alamat'}
                                        </button>
                                    </div>
                                </>
                            )}

                        </div>
                    </div>
                )}


            {isShippingModalOpen && (
                <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[85vh] sm:max-h-[70vh] flex flex-col overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0">
                            <h3 className="text-lg font-bold text-dark">Pilih Opsi Pengiriman</h3>
                            <button onClick={() => setIsShippingModalOpen(false)}><XMarkIcon className="w-6 h-6 text-gray-400" /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-gray-50">
                            {shippingOptions.length > 0 ? (
                                <div className="space-y-3">
                                    {shippingOptions.map((option, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => { handleShippingSelect(option); setIsShippingModalOpen(false); }}
                                            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${selectedShipping === option ? 'border-amber-500 border-2 bg-amber-50/50' : 'bg-white border-gray-200 hover:bg-gray-50'}`}
                                        >
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-sm font-bold text-gray-900">
                                                        {option.courier_name}
                                                    </span>
                                                    <span className="text-[10px] font-bold tracking-wider uppercase bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                                                        {option.courier_service_name}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-gray-500">Estimasi tiba: {option.duration}</div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="text-sm font-bold text-amber-600">Rp {new Intl.NumberFormat('id-ID').format(option.price)}</div>
                                                <div className={`w-5 h-5 rounded-full flex flex-shrink-0 items-center justify-center border transition-colors ${selectedShipping === option ? 'border-amber-500 bg-amber-500 text-white' : 'border-gray-300 text-transparent'}`}>
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-10">
                                    <p className="text-gray-500">Tidak ada opsi pengiriman tersedia.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}
