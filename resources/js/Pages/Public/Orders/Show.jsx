import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import OrderChatWidget from '@/Components/OrderChatWidget';

export default function Show({ order }) {
    const { auth } = usePage().props;
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    // Payment Logic
    // Force custom payment page
    const paymentLink = route('checkout.payment', order.id);

    const getPaymentMethodName = (code) => {
        if (!code) return 'Transfer Bank';
        const methods = {
            'MYBVA': 'Maybank VA', 'PERMATAVA': 'Permata VA', 'BNIVA': 'BNI VA',
            'BRIVA': 'BRI VA', 'MANDIRIVA': 'Mandiri VA', 'BCAVA': 'BCA VA',
            'ALFAMART': 'Alfamart', 'INDOMARET': 'Indomaret', 'QRIS': 'QRIS',
            'OVO': 'OVO', 'GOPAY': 'GoPay', 'SHOPEEPAY': 'ShopeePay',
        };
        return methods[code] || code;
    };

    const handleCompleteOrder = () => {
        // Trigger Custom Modal instead of window.confirm
        setShowConfirmModal(true);
    };

    const confirmCompleteOrder = () => {
        router.post(route('orders.complete', order.id), {}, {
            onFinish: () => setShowConfirmModal(false)
        });
    };

    // Tracking Logic
    const [trackingHistory, setTrackingHistory] = React.useState(null);
    const [isLoadingTracking, setIsLoadingTracking] = React.useState(false);

    React.useEffect(() => {
        if (order.status === 'shipped' && order.tracking_number) {
            setIsLoadingTracking(true);
            fetch(route('tracking.api', { resi: order.tracking_number, courier: order.courier }))
                .then(res => res.json())
                .then(data => {
                    // Biteship returns history inside courier object
                    if (data && data.courier && data.courier.history && data.courier.history.length > 0) {
                        setTrackingHistory(data.courier.history[0]);
                    }
                })
                .catch(err => console.error(err))
                .finally(() => setIsLoadingTracking(false));
        }
    }, [order.id, order.status, order.tracking_number]);

    return (
        <Layout showBottomNav={false}>
            <Head title={`Order #${order.id}`} />

            <div className="bg-gray-100 min-h-screen pb-32 font-sans text-gray-800">

                {/* Navbar */}
                <div className="bg-white sticky top-0 z-20 px-4 py-3 flex items-center shadow-sm border-b border-gray-100">
                    <Link href="/pesanan" className="p-2 -ml-2 text-gray-900 hover:bg-gray-100 rounded-full transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    </Link>
                    <h1 className="ml-2 text-lg font-bold text-gray-900">Rincian Pesanan</h1>
                </div>

                {/* MAIN CONTENT CARD */}
                <div className="bg-white mt-3 mx-0 md:mx-4 md:rounded-lg shadow-sm border-t border-b md:border border-gray-100 overflow-hidden">

                    {/* 1. Status Header (Themed) */}
                    <div className="bg-gray-900 px-4 py-6 text-white text-center relative overflow-hidden">
                        <h2 className="text-xl font-bold relative z-10 tracking-wide">
                            {order.status === 'pending' && 'Menunggu Pembayaran'}
                            {order.status === 'processing' && 'Sedang Dikemas'}
                            {order.status === 'shipped' && 'Sedang Dikirim'}
                            {order.status === 'completed' && 'Pesanan Selesai'}
                            {order.status === 'cancelled' && 'Dibatalkan'}
                        </h2>
                        <p className="text-white/60 text-xs mt-1 relative z-10 font-sans tracking-widest uppercase">ID: #{order.id}</p>
                    </div>

                    {/* 2. Info Pengiriman (Tracking) */}
                    {order.status !== 'pending' && order.status !== 'cancelled' && (
                        <div className="px-5 py-5 border-b border-gray-50">
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Info Pengiriman</h3>
                                {order.tracking_number && (
                                    <a
                                        href={`/lacak?resi=${encodeURIComponent(order.tracking_number)}&courier=${encodeURIComponent(order.courier || '')}`}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-md hover:shadow-lg hover:from-amber-600 hover:to-orange-600 transition-all"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        Lacak Paket
                                    </a>
                                )}
                            </div>

                            <div className="text-sm font-medium text-gray-900 mb-1 flex items-center gap-2">
                                <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-xs font-bold border border-gray-200 uppercase text-[10px] tracking-wider">
                                    {order.courier ? order.courier : 'Kurir'}
                                </span>
                                {order.tracking_number && <span className="font-mono text-gray-500 text-xs tracking-wide">{order.tracking_number}</span>}
                            </div>

                            {/* Helper / Latest Status */}
                            <div className="flex gap-4 mt-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
                                <div className="mt-1">
                                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm text-gray-600">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 012-2v0a2 2 0 012 2m0 0a2 2 0 012-2m0 0a2 2 0 012-2m0 0a2 2 0 012-2m0 0a2 2 0 012-2" /></svg>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-gray-800 font-medium text-sm leading-snug">
                                        {isLoadingTracking ? 'Memuat status...' : trackingHistory ? trackingHistory.note :
                                            order.status === 'shipped' ? 'Paket sedang dalam perjalanan menuju lokasi Anda.' :
                                                order.status === 'processing' ? 'Penjual sedang mengemas pesanan Anda.' :
                                                    order.status === 'completed' ? 'Paket telah diterima dengan baik.' : 'Status pengiriman belum tersedia.'}
                                    </p>
                                    <p className="text-[10px] text-gray-400 mt-1.5 font-medium uppercase tracking-wide">
                                        {trackingHistory ? new Date(trackingHistory.updated_at).toLocaleString('id-ID') : new Date(order.updated_at).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 3. Alamat Pengiriman */}
                    <div className="px-5 py-5">
                        <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-widest">Alamat Pengiriman</h3>
                        <div className="flex gap-4 items-start">
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 flex-shrink-0 mt-0.5">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                {(() => {
                                    const parts = order.shipping_address ? order.shipping_address.split('|') : [];
                                    const recipientName = parts[0] || auth.user.name;
                                    const recipientPhone = parts[1] || auth.user.phone;
                                    let addressText = parts[2] || order.shipping_address || '-';
                                    if (addressText.includes(', Area ID:')) addressText = addressText.split(', Area ID:')[0];
                                    return (
                                        <>
                                            <div className="text-sm font-bold text-gray-900">{recipientName} <span className="text-gray-500 font-normal">({recipientPhone})</span></div>
                                            <p className="text-sm text-gray-600 leading-relaxed mt-1">{addressText}</p>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>

                </div>

                {/* 4. Product List */}
                <div className="bg-white mt-3 mx-0 md:mx-4 md:rounded-lg shadow-sm border-t border-b md:border border-gray-100 p-5">
                    <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3">
                        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Rincian Produk</h3>
                        <div className="flex items-center gap-1.5 text-xs text-gray-700 font-bold bg-gray-100 px-2 py-1 rounded-md">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            <span>Nusantara Bread</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {order.items.map((item) => (
                            <div key={item.id} className="flex gap-4">
                                <div className="w-20 h-20 border border-gray-100 rounded-lg bg-gray-50 overflow-hidden flex-shrink-0 relative shadow-sm">
                                    <img
                                        src={item.product.image ? `/storage/${item.product.image}` : `https://placehold.co/100x100?text=Produk`}
                                        alt={item.product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-gray-900 line-clamp-2 leading-tight mb-1">{item.product.name}</h4>
                                    <div className="flex justify-between items-start mt-1">
                                        <p className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                                            {item.product && item.product.category ? item.product.category.name : 'Roti'}
                                        </p>
                                        <span className="text-xs font-bold text-gray-900">x{item.quantity}</span>
                                    </div>
                                    <div className="flex justify-end mt-2">
                                        <span className="text-sm font-bold text-gray-900">Rp{new Intl.NumberFormat('id-ID').format(item.price)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 5. Payment Detail */}
                <div className="bg-white mt-3 mx-0 md:mx-4 md:rounded-lg shadow-sm border-t border-b md:border border-gray-100 p-5 mb-24">
                    <h3 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-widest">Rincian Pembayaran</h3>
                    <div className="space-y-3 text-sm text-gray-600">
                        <div className="flex justify-between">
                            <span>Metode Pembayaran</span>
                            <span className="font-medium text-gray-900">{getPaymentMethodName(order.payment_method)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Subtotal Produk</span>
                            <span>Rp{new Intl.NumberFormat('id-ID').format(order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0))}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Ongkos Kirim</span>
                            <span>Rp{new Intl.NumberFormat('id-ID').format(order.total_price - order.items.reduce((acc, item) => acc + (item.price * item.quantity), 0))}</span>
                        </div>
                        <div className="flex justify-between items-center font-bold text-lg text-gray-900 pt-4 border-t border-dashed border-gray-200 mt-2">
                            <span>Total Belanja</span>
                            <span className="text-gray-900">Rp{new Intl.NumberFormat('id-ID').format(order.total_price)}</span>
                        </div>
                    </div>
                </div>

                {/* BOTTOM ACTION BAR */}
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-safe flex justify-end items-center gap-3 z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                    {order.status === 'pending' ? (
                        <a href={paymentLink} className="flex-1 bg-white border border-black text-black font-bold text-sm py-3 rounded text-center hover:bg-gray-50">
                            Bayar Sekarang
                        </a>
                    ) : order.status === 'shipped' ? (
                        <>
                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('open-order-chat', {
                                    detail: {
                                        id: order.id,
                                        product_name: order.items[0]?.product?.name || 'Pesanan #' + order.id,
                                        price_display: 'Rp' + new Intl.NumberFormat('id-ID').format(order.total_price),
                                        status: order.status,
                                        image_url: order.items[0]?.product?.image ? `/storage/${order.items[0].product.image}` : null
                                    }
                                }))}
                                className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold text-sm py-3 rounded text-center hover:bg-gray-50"
                            >
                                Hubungi Penjual
                            </button>
                            <button onClick={handleCompleteOrder} className="flex-1 bg-white border border-black text-black font-bold text-sm py-3 rounded text-center hover:bg-gray-50">
                                Pesanan Diterima
                            </button>
                        </>
                    ) : (order.status === 'completed' || order.status === 'cancelled') ? (
                        <Link href="/produk" className="flex-1 bg-white border border-black text-black font-bold text-sm py-3 rounded text-center hover:bg-gray-50">
                            Beli Lagi
                        </Link>
                    ) : (
                        <button
                            onClick={() => window.dispatchEvent(new CustomEvent('open-order-chat', {
                                detail: {
                                    id: order.id,
                                    product_name: order.items[0]?.product?.name || 'Pesanan #' + order.id,
                                    price_display: 'Rp' + new Intl.NumberFormat('id-ID').format(order.total_price),
                                    status: order.status,
                                    image_url: order.items[0]?.product?.image ? `/storage/${order.items[0].product.image}` : null
                                }
                            }))}
                            className="flex-1 bg-white border border-gray-300 text-gray-700 font-bold text-sm py-3 rounded text-center hover:bg-gray-50"
                        >
                            Hubungi Penjual
                        </button>
                    )}
                </div>

                {/* Custom Confirmation Modal */}
                {showConfirmModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        {/* Backdrop */}
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)}></div>

                        {/* Modal Content */}
                        <div className="bg-white rounded-2xl w-full max-w-sm p-6 relative z-10 shadow-2xl transform transition-all scale-100">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Terima Pesanan?</h3>
                                <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                                    Pastikan produk sudah sesuai dan dalam kondisi baik. Pesanan tidak dapat dikembalikan setelah dikonfirmasi.
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowConfirmModal(false)}
                                        className="flex-1 py-2.5 px-4 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        onClick={confirmCompleteOrder}
                                        className="flex-1 py-2.5 px-4 bg-black rounded-lg text-sm font-semibold text-white hover:bg-gray-800 transition-colors shadow-lg shadow-black/20"
                                    >
                                        Konfirmasi
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
            {/* Order Chat Widget */}
            <OrderChatWidget />
        </Layout>
    );
}
