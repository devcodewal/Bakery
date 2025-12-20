import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import axios from 'axios';
import { ClipboardIcon, CheckCircleIcon, ClockIcon, ExclamationTriangleIcon, ShoppingBagIcon, ChevronLeftIcon, CreditCardIcon } from '@heroicons/react/24/outline';

export default function Payment({ order, isExpired = false, midtransClientKey, midtransSnapUrl }) {
    const [copied, setCopied] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);
    const [checking, setChecking] = useState(false);
    const [hasCheckedExpiry, setHasCheckedExpiry] = useState(false);
    const [actuallyExpired, setActuallyExpired] = useState(false);
    const [snapLoaded, setSnapLoaded] = useState(false);

    // Load Midtrans Snap script
    useEffect(() => {
        if (!midtransSnapUrl || !midtransClientKey) return;

        const existingScript = document.querySelector(`script[src="${midtransSnapUrl}"]`);
        if (existingScript) {
            setSnapLoaded(true);
            return;
        }

        const script = document.createElement('script');
        script.src = midtransSnapUrl;
        script.setAttribute('data-client-key', midtransClientKey);
        script.async = true;
        script.onload = () => setSnapLoaded(true);
        document.body.appendChild(script);

        return () => { };
    }, [midtransSnapUrl, midtransClientKey]);

    // Check status function
    const checkStatus = () => {
        if (order.payment_status === 'paid' || checking) return;

        setChecking(true);
        axios.post(route('checkout.payment.check', order.id))
            .then((response) => {
                if (response.data?.status === 'paid') {
                    window.location.href = response.data.redirect_url || route('orders.show', order.id);
                }
            })
            .catch(() => { })
            .finally(() => setChecking(false));
    };

    // Open Midtrans Snap popup
    const openSnapPopup = () => {
        if (!snapLoaded || !order.snap_token) {
            alert('Pembayaran belum siap. Silakan refresh halaman.');
            return;
        }

        window.snap.pay(order.snap_token, {
            onSuccess: function (result) {
                console.log('Payment success:', result);
                // Call finish route to update payment status and send email
                window.location.href = `/payment/midtrans-finish?order_id=${order.order_number}&transaction_status=settlement`;
            },
            onPending: function (result) {
                console.log('Payment pending:', result);
                checkStatus();
            },
            onError: function (result) {
                console.log('Payment error:', result);
                alert('Pembayaran gagal. Silakan coba lagi.');
            },
            onClose: function () {
                console.log('Payment popup closed');
                checkStatus();
            }
        });
    };

    // Calculate time left
    useEffect(() => {
        if (!order.payment_expired_at) {
            setHasCheckedExpiry(true);
            return;
        }

        const calculateTimeLeft = () => {
            const expiry = new Date(order.payment_expired_at);
            const now = new Date();
            const diff = expiry - now;

            if (diff <= 0) {
                setTimeLeft(null);
                setActuallyExpired(true);
            } else {
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeft({ hours, minutes, seconds, total: diff });
            }
            setHasCheckedExpiry(true);
        };

        calculateTimeLeft();
        const interval = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(interval);
    }, [order.payment_expired_at]);

    // Auto-check payment status every 15 seconds
    useEffect(() => {
        const checkInterval = setInterval(checkStatus, 15000);
        return () => clearInterval(checkInterval);
    }, [order.id, order.payment_status]);

    const copyToClipboard = (text, type) => {
        navigator.clipboard.writeText(String(text));
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID').format(amount);
    };

    // Show loading while checking expiry
    if (!hasCheckedExpiry) {
        return (
            <Layout>
                <Head title="Memuat..." />
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-8 h-8 border-4 border-gray-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Memuat pembayaran...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    // Show expired
    if (isExpired || actuallyExpired) {
        return (
            <Layout>
                <Head title="Pembayaran Kadaluarsa" />
                <div className="min-h-screen bg-gray-50 py-16 px-4 flex items-center justify-center">
                    <div className="max-w-md w-full bg-white rounded-2xl shadow-lg border border-red-100 p-8 text-center">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ExclamationTriangleIcon className="w-8 h-8 text-red-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">Pembayaran Kadaluarsa</h1>
                        <p className="text-gray-600 mb-6">Batas waktu pembayaran sudah habis. Silakan buat pesanan baru.</p>
                        <Link href="/produk" className="inline-block bg-gray-900 text-white font-bold px-8 py-3 rounded-xl hover:bg-black transition">
                            Kembali ke Menu
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout showBottomNav={false} showNavbar={false}>
            <Head title="Selesaikan Pembayaran" />

            {/* ========== MOBILE LAYOUT ========== */}
            <div className="lg:hidden min-h-screen bg-gray-50">
                {/* Mobile Header */}
                <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
                    <div className="px-4 h-14 flex items-center">
                        <Link href="/pesanan" className="p-2 -ml-2 text-gray-700 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors">
                            <ChevronLeftIcon className="w-5 h-5" />
                        </Link>
                        <h1 className="text-base font-bold ml-2 text-gray-900">Pembayaran</h1>
                    </div>
                </div>

                {/* Timer */}
                {timeLeft && (
                    <div className="bg-gray-900 px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white">
                            <ClockIcon className="w-4 h-4" />
                            <span className="text-sm">Bayar dalam</span>
                        </div>
                        <div className="font-mono text-lg font-bold text-white">
                            {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                        </div>
                    </div>
                )}

                {/* Main Content */}
                <div className="px-4 py-4 pb-48 space-y-4">
                    {/* Order Summary Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-4 border-b border-gray-100 bg-gray-50">
                            <div className="flex items-center gap-2">
                                <ShoppingBagIcon className="w-5 h-5 text-gray-500" />
                                <span className="font-bold text-gray-900">Detail Pesanan</span>
                            </div>
                        </div>

                        {/* Product Items */}
                        <div className="p-4 space-y-3">
                            {order.items && order.items.length > 0 ? (
                                order.items.map((item, idx) => (
                                    <div key={idx} className="flex gap-3">
                                        <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                            <img
                                                src={item.product?.image ? `/storage/${item.product.image}` : 'https://placehold.co/100x100?text=Roti'}
                                                alt={item.product?.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-900 text-sm line-clamp-1">{item.product?.name || 'Produk'}</p>
                                            <p className="text-xs text-gray-500">x{item.quantity}</p>
                                            <p className="text-sm font-semibold text-gray-900 mt-1">
                                                Rp{formatCurrency(item.price * item.quantity)}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-sm text-center py-4">Memuat item...</p>
                            )}
                        </div>

                        {/* Total */}
                        <div className="p-4 bg-gray-50 border-t border-gray-100">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-gray-900">Total Pembayaran</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xl font-bold text-amber-600">Rp{formatCurrency(order.total_price)}</span>
                                    <button
                                        onClick={() => copyToClipboard(order.total_price, 'amount')}
                                        className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg transition"
                                    >
                                        {copied === 'amount' ? <CheckCircleIcon className="w-4 h-4 text-green-500" /> : <ClipboardIcon className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">#{order.order_number}</p>
                        </div>
                    </div>

                    {/* Payment Action Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CreditCardIcon className="w-8 h-8 text-amber-600" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 mb-2">Pilih Metode Pembayaran</h2>
                            <p className="text-gray-600 text-sm mb-4">
                                Klik tombol di bawah untuk memilih metode pembayaran
                            </p>
                            <p className="text-xs text-gray-400">
                                Pembayaran aman via Midtrans
                            </p>
                        </div>
                    </div>
                </div>

                {/* Mobile Bottom Bar */}
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-50 p-4 pb-8">
                    <div className="flex items-center justify-center gap-2 mb-3">
                        <div className={`w-2 h-2 rounded-full ${checking ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}></div>
                        <span className="text-xs text-gray-500">{checking ? 'Memeriksa...' : 'Auto-cek setiap 15 detik'}</span>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={checkStatus}
                            disabled={checking}
                            className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 disabled:opacity-50 transition text-sm"
                        >
                            Cek Status
                        </button>
                        <button
                            onClick={openSnapPopup}
                            disabled={!snapLoaded}
                            className="flex-[2] py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
                        >
                            {!snapLoaded ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Memuat...</span>
                                </>
                            ) : (
                                <>
                                    <CreditCardIcon className="w-5 h-5" />
                                    <span>Bayar Sekarang</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* ========== DESKTOP LAYOUT ========== */}
            <div className="hidden lg:block min-h-screen bg-gray-100 py-8 px-8">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-6">
                        <Link href="/pesanan" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 text-sm">
                            <ChevronLeftIcon className="w-4 h-4" />
                            Kembali ke Pesanan
                        </Link>
                        <h1 className="text-2xl font-bold text-gray-900">Selesaikan Pembayaran</h1>
                    </div>

                    {/* 2 Column Layout */}
                    <div className="grid grid-cols-3 gap-6">
                        {/* Left Column - Order Details */}
                        <div className="col-span-2 space-y-4">
                            {/* Timer Card */}
                            {timeLeft && (
                                <div className="bg-gray-900 rounded-xl p-4 text-white">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <ClockIcon className="w-5 h-5" />
                                            <span>Bayar sebelum waktu habis</span>
                                        </div>
                                        <div className="font-mono text-2xl font-bold">
                                            {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Order Items Card */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 bg-gray-50">
                                    <div className="flex items-center gap-2">
                                        <ShoppingBagIcon className="w-5 h-5 text-gray-500" />
                                        <span className="font-bold text-gray-900">Detail Pesanan</span>
                                        <span className="text-xs text-gray-500 ml-2">#{order.order_number}</span>
                                    </div>
                                </div>

                                <div className="divide-y divide-gray-100">
                                    {order.items && order.items.length > 0 ? (
                                        order.items.map((item, idx) => (
                                            <div key={idx} className="p-4 flex gap-4">
                                                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                                    <img
                                                        src={item.product?.image ? `/storage/${item.product.image}` : 'https://placehold.co/100x100?text=Roti'}
                                                        alt={item.product?.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900">{item.product?.name || 'Produk'}</p>
                                                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-gray-900">Rp{formatCurrency(item.price * item.quantity)}</p>
                                                    <p className="text-xs text-gray-500">@Rp{formatCurrency(item.price)}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-8 text-center text-gray-500">Memuat item...</div>
                                    )}
                                </div>

                                {/* Subtotal */}
                                <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-2">
                                    {order.discount_amount > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">Diskon</span>
                                            <span className="text-green-600">-Rp{formatCurrency(order.discount_amount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-200">
                                        <span className="text-gray-900">Total Pembayaran</span>
                                        <span className="text-amber-600">Rp{formatCurrency(order.total_price)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Payment Action */}
                        <div className="col-span-1">
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-24">
                                <div className="p-6 text-center border-b border-gray-100">
                                    <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CreditCardIcon className="w-10 h-10 text-amber-600" />
                                    </div>
                                    <h2 className="text-lg font-bold text-gray-900 mb-2">Metode Pembayaran</h2>
                                    <p className="text-gray-600 text-sm">
                                        Pilih metode pembayaran yang tersedia
                                    </p>
                                </div>

                                <div className="p-4 space-y-3">
                                    <button
                                        onClick={openSnapPopup}
                                        disabled={!snapLoaded}
                                        className="w-full py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
                                    >
                                        {!snapLoaded ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                <span>Memuat...</span>
                                            </>
                                        ) : (
                                            <>
                                                <CreditCardIcon className="w-5 h-5" />
                                                <span>Bayar Sekarang</span>
                                            </>
                                        )}
                                    </button>

                                    <button
                                        onClick={checkStatus}
                                        disabled={checking}
                                        className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 disabled:opacity-50 transition"
                                    >
                                        {checking ? 'Memeriksa...' : 'Cek Status Pembayaran'}
                                    </button>

                                    <div className="text-center pt-2">
                                        <div className="inline-flex items-center gap-2 text-xs text-gray-500">
                                            <div className={`w-2 h-2 rounded-full ${checking ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`}></div>
                                            {checking ? 'Memeriksa...' : 'Auto-cek setiap 15 detik'}
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 bg-gray-50 border-t border-gray-100">
                                    <p className="text-xs text-gray-500 text-center">
                                        Pembayaran diproses secara aman oleh Midtrans
                                    </p>
                                    <div className="flex justify-center gap-2 mt-3">
                                        <div className="flex items-center gap-1 text-xs text-gray-400">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                            </svg>
                                            <span>Secure Payment</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
