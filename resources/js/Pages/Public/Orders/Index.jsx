import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function Index({ orders = { data: [] }, filteredStatus = 'all' }) {
    // Map status codes to tab names (Reverse mapping for display)
    // Removed 'all': 'Semua' as requested
    const statusMap = {
        'pending': 'Belum Bayar',
        'processing': 'Dikemas',
        'shipped': 'Dikirim',
        'completed': 'Selesai',
        'cancelled': 'Dibatalkan'
    };

    // Map tab names/keys to URL params (Forward mapping for action)
    const tabMap = {
        'Belum Bayar': 'pending',
        'Dikemas': 'processing',
        'Dikirim': 'shipped',
        'Selesai': 'completed',
        'Dibatalkan': 'cancelled'
    };

    // Determine active tab from prop or default
    // Default to 'Belum Bayar' (first tab) instead of 'Semua'
    const activeTab = statusMap[filteredStatus] || 'Belum Bayar';
    const tabs = Object.keys(tabMap);

    const handleTabClick = (tabName) => {
        const statusParam = tabMap[tabName];
        router.get(route('orders.index'), { status: statusParam }, { preserveState: true, replace: true });
    };

    // Helper for Text Status (Clean Style)
    const renderStatusText = (status) => {
        switch (status) {
            case 'completed': return <span className="text-green-600">Selesai</span>;
            case 'pending': return <span className="text-gray-900 font-bold">Belum Bayar</span>;
            case 'processing': return <span className="text-gray-600">Dikemas</span>;
            case 'shipped': return <span className="text-gray-600">Dikirim</span>;
            case 'cancelled': return <span className="text-red-500">Dibatalkan</span>;
            default: return <span className="text-gray-500">{status}</span>;
        }
    };

    return (
        <Layout showBottomNav={true}>
            <Head title="Pesanan Saya" />

            <div className="bg-gray-50 min-h-screen pb-24 font-sans text-gray-800">

                {/* 1. Header & Tabs (Sticky) */}
                <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-100">
                    {/* Header */}
                    <div className="px-4 py-3 flex items-center gap-3">
                        <Link href="/produk" className="p-1 -ml-1 text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </Link>
                        <h1 className="text-lg font-bold text-gray-900">Pesanan Saya</h1>
                    </div>

                    {/* Scrollable Tabs */}
                    <div className="flex overflow-x-auto hide-scrollbar px-2">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => handleTabClick(tab)}
                                className={`flex-shrink-0 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative ${activeTab === tab
                                    ? 'text-gray-900 font-bold'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                <span>{tab}</span>
                                {activeTab === tab && (
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900 rounded-t-full mx-3"></div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. Order List */}
                <div className="mt-3 space-y-3">
                    {orders.data.length > 0 ? (
                        orders.data.map((order) => {
                            // Thumbnail Logic
                            const firstItem = order.items && order.items.length > 0 ? order.items[0] : null;
                            const product = firstItem ? firstItem.product : null;
                            const imageUrl = product && product.image
                                ? `/storage/${product.image}`
                                : `https://placehold.co/100x100?text=Roti`;

                            return (
                                <div key={order.id} className="bg-white p-5 shadow-sm border border-gray-100 rounded-xl mx-4">

                                    {/* Header: Status */}
                                    <div className="flex justify-end items-center mb-4 pb-2 border-b border-gray-50">
                                        <div className="text-xs font-bold tracking-wide uppercase">
                                            {renderStatusText(order.status)}
                                        </div>
                                    </div>

                                    {/* Body: Product Info */}
                                    <Link href={`/pesanan/${order.id}`} className="flex gap-4 mb-4 group">
                                        <div className="w-20 h-20 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden flex-shrink-0 shadow-sm group-hover:shadow-md transition-all">
                                            <img src={imageUrl} alt="Product" className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0 py-1">
                                            <h3 className="text-base font-bold text-gray-900 line-clamp-1 group-hover:text-gray-700 transition-colors">
                                                {product ? product.name : `Order #${order.id}`}
                                            </h3>
                                            <div className="flex justify-between items-start mt-2">
                                                <p className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                                    {product && product.category ? product.category.name : 'Roti'}
                                                </p>
                                                <span className="text-sm text-gray-900 font-bold">x{order.items_count}</span>
                                            </div>
                                        </div>
                                    </Link>

                                    {/* Footer: Total & Buttons */}
                                    <div>
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg mb-4 border border-gray-100">
                                            <span className="text-xs text-gray-600 font-medium">Total Pesanan</span>
                                            <span className="text-base font-bold text-gray-900">Rp{new Intl.NumberFormat('id-ID').format(order.total_price)}</span>
                                        </div>

                                        <div className="flex justify-end gap-3">
                                            {order.status === 'completed' && (
                                                <>
                                                    {/* Beri Ulasan button - links to product page review section */}
                                                    {product && (
                                                        <Link
                                                            href={`/produk/${product.slug || product.id}#ulasan`}
                                                            className="px-5 py-2.5 bg-amber-500 text-white text-xs font-bold rounded-lg hover:bg-amber-600 transition-colors uppercase tracking-wider shadow-sm"
                                                        >
                                                            Beri Ulasan
                                                        </Link>
                                                    )}
                                                    <Link href="/produk" className="px-5 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition-colors uppercase tracking-wider shadow-sm">
                                                        Beli Lagi
                                                    </Link>
                                                </>
                                            )}

                                            {order.status === 'pending' && (
                                                <Link href={`/pesanan/${order.id}`} className="px-6 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition-colors uppercase tracking-wider shadow-sm">
                                                    Bayar
                                                </Link>
                                            )}

                                            {order.status === 'shipped' && (
                                                <Link href={`/pesanan/${order.id}`} className="px-6 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition-colors uppercase tracking-wider shadow-sm">
                                                    Terima Pesanan
                                                </Link>
                                            )}

                                            {(order.status === 'processing' || order.status === 'cancelled') && (
                                                <Link href={`/pesanan/${order.id}`} className="px-6 py-2.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition-colors uppercase tracking-wider shadow-sm">
                                                    Rincian
                                                </Link>
                                            )}
                                        </div>
                                    </div>

                                </div>
                            );
                        })
                    ) : (
                        /* Empty State */
                        <div className="flex flex-col items-center justify-center py-24 text-center px-6">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                                <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Belum ada pesanan</h3>
                            <p className="text-sm text-gray-500 mb-8 max-w-xs mx-auto leading-relaxed">Keranjangmu masih kosong nih. Yuk isi dengan roti favoritmu!</p>
                            <Link href="/produk" className="px-8 py-3 bg-gray-900 text-white text-sm font-bold rounded-full hover:bg-black transition-colors">
                                Mulai Belanja
                            </Link>
                        </div>
                    )}
                </div>

            </div>
        </Layout>
    );
}
