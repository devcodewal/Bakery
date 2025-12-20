import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { TrashIcon, MinusIcon, PlusIcon, ShoppingBagIcon, CheckIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

export default function Index({ cartItems }) {
    const { delete: destroy } = useForm();
    const [itemToDelete, setItemToDelete] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    // Selection State
    const [selectedItems, setSelectedItems] = useState([]);

    useEffect(() => {
        if (selectedItems.length === 0 && cartItems.length > 0) {
            setSelectedItems(cartItems.map(item => item.id));
        }
    }, [cartItems.length]);

    const toggleSelect = (id) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter(itemId => itemId !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    const toggleSelectAll = () => {
        if (selectedItems.length === cartItems.length) {
            setSelectedItems([]);
        } else {
            setSelectedItems(cartItems.map(item => item.id));
        }
    };

    const updateQuantity = (id, quantity) => {
        router.post(`/keranjang/${id}/update`, { quantity }, {
            preserveScroll: true,
        });
    };

    const removeItem = (id) => {
        setItemToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (itemToDelete) {
            router.post(`/keranjang/${itemToDelete}/hapus`, {}, {
                preserveScroll: true,
                onFinish: () => {
                    setIsDeleteModalOpen(false);
                    setItemToDelete(null);
                    setSelectedItems(selectedItems.filter(id => id !== itemToDelete));
                    toast.success('Produk dihapus dari keranjang');
                }
            });
        }
    };

    const subtotal = cartItems
        .filter(item => selectedItems.includes(item.id))
        .reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

    const handleCheckout = () => {
        if (selectedItems.length === 0) return;
        router.get(route('checkout.index'), {
            items: selectedItems.join(',')
        });
    };

    return (
        <Layout showBottomNav={false} showNavbar={false}>
            <Head title="Keranjang Belanja" />

            {/* Custom Header - Mobile */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-100 px-4 h-14 flex items-center shadow-sm">
                <Link href="/produk" className="p-2 -ml-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                </Link>
                <h1 className="text-base font-bold ml-2 text-gray-900">Keranjang</h1>
                <span className="ml-auto text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                    {cartItems.length} item
                </span>
            </div>

            {/* Desktop Header */}
            <div className="hidden md:flex fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200 h-16 items-center px-8 shadow-sm">
                <Link href="/" className="text-xl font-bold text-gray-900">
                    Nusantara Bread <span className="text-amber-500">Atelier.</span>
                </Link>
                <div className="ml-8 flex items-center gap-2">
                    <ShoppingBagIcon className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Keranjang Belanja</span>
                </div>
            </div>

            <div className="bg-gray-50 min-h-screen pt-14 md:pt-24 pb-32 md:pb-24">
                <div className="max-w-5xl mx-auto px-0 md:px-4">

                    {cartItems.length > 0 ? (
                        <>
                            {/* ========== DESKTOP TABLE LAYOUT ========== */}
                            <div className="hidden md:block">
                                {/* Table Header */}
                                <div className="bg-white rounded-t-xl border border-gray-200 px-6 py-4">
                                    <div className="grid grid-cols-12 gap-4 items-center text-sm font-medium text-gray-500">
                                        <div className="col-span-5 flex items-center gap-4">
                                            <button
                                                onClick={toggleSelectAll}
                                                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${selectedItems.length === cartItems.length
                                                    ? 'bg-gray-900 border-gray-900'
                                                    : 'border-gray-300 hover:border-gray-400'
                                                    }`}
                                            >
                                                {selectedItems.length === cartItems.length && <CheckIcon className="w-3 h-3 text-white stroke-[3]" />}
                                            </button>
                                            <span>Produk</span>
                                        </div>
                                        <div className="col-span-2 text-center whitespace-nowrap">Harga Satuan</div>
                                        <div className="col-span-2 text-center">Kuantitas</div>
                                        <div className="col-span-2 text-center whitespace-nowrap">Total Harga</div>
                                        <div className="col-span-1 text-center">Aksi</div>
                                    </div>
                                </div>

                                {/* Table Body */}
                                <div className="bg-white border-x border-b border-gray-200 rounded-b-xl divide-y divide-gray-100">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="px-6 py-5 hover:bg-gray-50/50 transition-colors">
                                            <div className="grid grid-cols-12 gap-4 items-center">
                                                {/* Product Info */}
                                                <div className="col-span-5 flex items-center gap-4">
                                                    <button
                                                        onClick={() => toggleSelect(item.id)}
                                                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all flex-shrink-0 ${selectedItems.includes(item.id)
                                                            ? 'bg-gray-900 border-gray-900'
                                                            : 'border-gray-300 hover:border-gray-400'
                                                            }`}
                                                    >
                                                        {selectedItems.includes(item.id) && <CheckIcon className="w-3 h-3 text-white stroke-[3]" />}
                                                    </button>
                                                    <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                                                        <img
                                                            src={item.product.image ? `/storage/${item.product.image}` : `https://placehold.co/200x200?text=${item.product.name}`}
                                                            alt={item.product.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h3 className="font-semibold text-gray-900 line-clamp-2">{item.product.name}</h3>
                                                        <p className="text-sm text-gray-500 mt-1">{item.product.category?.name || 'Roti'}</p>
                                                    </div>
                                                </div>

                                                {/* Unit Price */}
                                                <div className="col-span-2 text-center">
                                                    <span className="font-medium text-gray-900">
                                                        Rp{new Intl.NumberFormat('id-ID').format(item.product.price)}
                                                    </span>
                                                </div>

                                                {/* Quantity */}
                                                <div className="col-span-2 flex justify-center">
                                                    <div className="flex items-center border border-gray-200 rounded-lg">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            disabled={item.quantity <= 1}
                                                            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                                        >
                                                            <MinusIcon className="w-4 h-4" />
                                                        </button>
                                                        <span className="w-10 text-center font-medium text-gray-900">{item.quantity}</span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            disabled={item.quantity >= item.product.stock}
                                                            className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                                                        >
                                                            <PlusIcon className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Total Price */}
                                                <div className="col-span-2 text-center">
                                                    <span className="font-bold text-gray-900">
                                                        Rp{new Intl.NumberFormat('id-ID').format(item.product.price * item.quantity)}
                                                    </span>
                                                </div>

                                                {/* Action */}
                                                <div className="col-span-1 flex justify-center">
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <TrashIcon className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* ========== MOBILE CARD LAYOUT (Premium Style) ========== */}
                            <div className="md:hidden">
                                <div className="space-y-3 p-4">
                                    {cartItems.map((item) => (
                                        <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                            <div className="flex gap-3">
                                                {/* Checkbox */}
                                                <div className="flex items-start pt-0.5">
                                                    <button
                                                        onClick={() => toggleSelect(item.id)}
                                                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${selectedItems.includes(item.id)
                                                            ? 'bg-gray-900 border-gray-900'
                                                            : 'border-gray-300'
                                                            }`}
                                                    >
                                                        {selectedItems.includes(item.id) && <CheckIcon className="w-3 h-3 text-white stroke-[3]" />}
                                                    </button>
                                                </div>

                                                {/* Image */}
                                                <div className="w-[72px] h-[72px] bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                                                    <img
                                                        src={item.product.image ? `/storage/${item.product.image}` : `https://placehold.co/200x200?text=${item.product.name}`}
                                                        alt={item.product.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>

                                                {/* Info */}
                                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                                    {/* Name */}
                                                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug">{item.product.name}</h3>

                                                    {/* Price & Controls Row */}
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="font-bold text-gray-900 text-base">
                                                            Rp{new Intl.NumberFormat('id-ID').format(item.product.price)}
                                                        </span>

                                                        {/* Quantity Controls */}
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={() => removeItem(item.id)}
                                                                className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mr-2"
                                                            >
                                                                <TrashIcon className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                                disabled={item.quantity <= 1}
                                                                className="w-7 h-7 flex items-center justify-center text-gray-500 bg-gray-100 rounded-lg disabled:opacity-30 hover:bg-gray-200 transition-colors"
                                                            >
                                                                <MinusIcon className="w-3.5 h-3.5" />
                                                            </button>
                                                            <span className="text-sm font-bold text-gray-900 w-8 text-center">{item.quantity}</span>
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                                disabled={item.quantity >= item.product.stock}
                                                                className="w-7 h-7 flex items-center justify-center text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-30 disabled:hover:bg-gray-100"
                                                            >
                                                                <PlusIcon className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        /* Empty State */
                        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                            <div className="w-28 h-28 bg-gradient-to-br from-amber-50 to-amber-100 rounded-full flex items-center justify-center mb-6">
                                <ShoppingBagIcon className="w-12 h-12 text-amber-400" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Keranjangmu Kosong</h2>
                            <p className="text-gray-500 mb-8 max-w-xs mx-auto text-sm">Sepertinya kamu belum menambahkan roti apapun.</p>
                            <Link
                                href="/produk"
                                className="bg-gray-900 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-black transition-all active:scale-95"
                            >
                                Mulai Belanja
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Sticky Bottom Checkout Bar */}
            {cartItems.length > 0 && (
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-50">
                    <div className="max-w-5xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
                        {/* Left side - Select All */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={toggleSelectAll}
                                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${selectedItems.length === cartItems.length
                                    ? 'bg-gray-900 border-gray-900'
                                    : 'border-gray-300'
                                    }`}
                            >
                                {selectedItems.length === cartItems.length && <CheckIcon className="w-3 h-3 text-white stroke-[3]" />}
                            </button>
                            <span className="text-sm text-gray-600 font-medium">Semua</span>
                        </div>

                        {/* Right side */}
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-xs text-gray-500">Total</p>
                                <span className="text-lg font-bold text-gray-900">
                                    Rp{new Intl.NumberFormat('id-ID').format(subtotal)}
                                </span>
                            </div>
                            <button
                                onClick={handleCheckout}
                                disabled={selectedItems.length === 0}
                                className={`min-w-[120px] px-5 py-3 font-bold text-sm rounded-xl whitespace-nowrap transition-all ${selectedItems.length > 0
                                    ? 'bg-gray-900 text-white shadow-lg hover:bg-black active:scale-95'
                                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                Checkout ({selectedItems.length})
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center px-4 bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-6 max-w-xs w-full text-center shadow-xl">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <TrashIcon className="w-6 h-6 text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Produk?</h3>
                        <p className="text-sm text-gray-500 mb-6">Produk ini akan hilang dari keranjangmu.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="flex-1 py-3 rounded-xl bg-gray-100 font-bold text-gray-700 text-sm hover:bg-gray-200 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 py-3 rounded-xl bg-red-500 font-bold text-white text-sm hover:bg-red-600 shadow-lg shadow-red-200 transition-colors"
                            >
                                Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}
