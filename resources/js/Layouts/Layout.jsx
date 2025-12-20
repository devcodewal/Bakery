import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Toaster, toast } from 'react-hot-toast';
import { ShoppingBagIcon, HeartIcon } from '@heroicons/react/24/solid';
import BottomNav from '@/Components/BottomNav';
import ChatWidget from '@/Components/ChatWidget';

export default function Layout({ children, showBottomNav = true, showNavbar = true }) {
    const { auth = { user: null }, cart_count = 0, wishlist_count = 0, site_settings = {}, flash = {} } = usePage().props;

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);



    return (
        <div className={`min-h-screen bg-secondary font-sans text-dark flex flex-col ${showBottomNav ? 'pb-16 md:pb-0' : ''} overflow-x-hidden`}>
            <Toaster
                position="top-center"
                reverseOrder={false}
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#fff',
                        color: '#1A1A1A',
                        borderRadius: '50px',
                        padding: '12px 24px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        border: '1px solid #E5E7EB',
                    },
                    success: {
                        iconTheme: {
                            primary: '#22C55E',
                            secondary: '#fff',
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: '#EF4444',
                            secondary: '#fff',
                        },
                    },
                }}
            />

            {/* Navbar - EXACT SAME AS HOME.JSX */}
            {showNavbar && (
                <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between">
                        <Link href="/" className="flex-shrink-0 group">
                            <h1 className="text-base md:text-2xl font-bold text-gray-900 tracking-tight transition-colors">
                                Nusantara Bread <span className="text-amber-500">Atelier.</span>
                            </h1>
                        </Link>
                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <div className="hidden md:block relative">
                                    <button
                                        onClick={() => document.getElementById('user-dropdown').classList.toggle('hidden')}
                                        className="flex items-center gap-1 text-gray-700 font-medium text-sm hover:text-amber-600 transition-colors"
                                    >
                                        {auth.user.name}
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    <div id="user-dropdown" className="hidden absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                                        <Link href="/profil" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                            Profil Saya
                                        </Link>
                                        <Link href="/pesanan" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                                            Pesanan Saya
                                        </Link>
                                        <hr className="my-1 border-gray-100" />
                                        <Link href="/keluar" method="post" as="button" className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                                            Logout
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                <div className="hidden md:flex gap-2 text-sm font-medium items-center">
                                    <Link href="/masuk" className="px-4 py-1.5 text-gray-700 border border-gray-200 rounded-full hover:border-gray-400 hover:text-gray-900 transition-all">
                                        Masuk
                                    </Link>
                                    <Link href="/daftar" className="px-4 py-1.5 bg-gray-900 text-white rounded-full hover:bg-black transition-all">
                                        Daftar
                                    </Link>
                                </div>
                            )}
                            <Link
                                href={auth.user ? "/favorit" : "/masuk"}
                                className="relative p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                            >
                                <HeartIcon className="w-5 h-5" />
                                {Number(wishlist_count) > 0 && (
                                    <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold h-3.5 w-3.5 flex items-center justify-center rounded-full ring-2 ring-white">
                                        {wishlist_count}
                                    </span>
                                )}
                            </Link>
                            <Link href="/keranjang" className="relative p-2 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-all">
                                <ShoppingBagIcon className="w-5 h-5" />
                                {Number(cart_count) > 0 && (
                                    <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold h-3.5 w-3.5 flex items-center justify-center rounded-full ring-2 ring-white">
                                        {cart_count}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </header>
            )}

            {/* Main Content */}
            <main className={`flex-grow md:pb-0 ${showNavbar ? 'pt-14' : ''}`}>
                {children}
            </main>

            {/* Footer - Minimalist */}
            <footer className="bg-white border-t border-gray-100 pt-8 md:pt-16 pb-20 md:pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Top Section - Links Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-8 mb-8 md:mb-12">
                        {/* Brand - Takes 2 columns on desktop */}
                        <div className="col-span-2">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">
                                Nusantara Bread <span className="text-amber-500">Atelier.</span>
                            </h3>
                            <p className="text-gray-500 text-sm leading-relaxed text-justify max-w-xs">
                                {site_settings?.footer_description || 'Menyajikan kehangatan dan kelezatan di setiap gigitan.'}
                            </p>
                        </div>

                        {/* Menu */}
                        <div>
                            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Menu</h4>
                            <ul className="space-y-2.5 text-sm">
                                <li><Link href="/" className="text-gray-500 hover:text-amber-600 transition-colors">Beranda</Link></li>
                                <li><Link href="/produk" className="text-gray-500 hover:text-amber-600 transition-colors">Produk</Link></li>
                                <li><Link href="/keranjang" className="text-gray-500 hover:text-amber-600 transition-colors">Keranjang</Link></li>
                            </ul>
                        </div>

                        {/* Bantuan */}
                        <div>
                            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Bantuan</h4>
                            <ul className="space-y-2.5 text-sm">
                                <li><Link href="/halaman/tentang-kami" className="text-gray-500 hover:text-amber-600 transition-colors">Tentang Kami</Link></li>
                                <li><Link href="/halaman/faq" className="text-gray-500 hover:text-amber-600 transition-colors">FAQ</Link></li>
                                <li><Link href="/halaman/cara-pembayaran" className="text-gray-500 hover:text-amber-600 transition-colors">Cara Pembayaran</Link></li>
                                <li><Link href="/halaman/informasi-pengiriman" className="text-gray-500 hover:text-amber-600 transition-colors">Informasi Pengiriman</Link></li>
                                <li><Link href="/halaman/privacy-policy" className="text-gray-500 hover:text-amber-600 transition-colors">Kebijakan Privasi</Link></li>
                                <li><Link href="/halaman/terms" className="text-gray-500 hover:text-amber-600 transition-colors">Syarat & Ketentuan</Link></li>
                            </ul>
                        </div>

                        {/* Kontak - Full width on mobile */}
                        <div className="col-span-2 md:col-span-1">
                            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4">Kontak</h4>
                            <ul className="space-y-2.5 text-sm">
                                {site_settings?.contact_email && (
                                    <li>
                                        <a href={`mailto:${site_settings.contact_email}`} className="text-gray-500 hover:text-amber-600 transition-colors break-words">
                                            {site_settings.contact_email}
                                        </a>
                                    </li>
                                )}
                                {site_settings?.contact_phone && (
                                    <li>
                                        <a href={`https://wa.me/${site_settings.contact_phone.replace(/\D/g, '')}`} className="text-gray-500 hover:text-amber-600 transition-colors">
                                            {site_settings.contact_phone}
                                        </a>
                                    </li>
                                )}
                            </ul>
                        </div>
                    </div>

                    {/* Payment Methods */}
                    {usePage().props.payment_methods && usePage().props.payment_methods.length > 0 && (
                        <div className="border-t border-gray-100 pt-6 mb-6">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Pembayaran:</span>
                                <div className="flex flex-wrap gap-2">
                                    {usePage().props.payment_methods.map((method) => (
                                        method.image && (
                                            <div key={method.id} className="h-7 px-2 flex items-center justify-center">
                                                <img src={method.image} alt={method.name} className="max-h-5 max-w-[60px] object-contain" />
                                            </div>
                                        )
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Copyright */}
                    <div className="border-t border-gray-100 pt-6">
                        <p className="text-gray-400 text-xs text-center">
                            &copy; {new Date().getFullYear()} {site_settings?.site_name || 'Nusantara Bread Atelier'}. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>

            {/* Bottom Navigation for Mobile */}
            {showBottomNav && <BottomNav />}

            {/* Chat Widget */}
            <ChatWidget />
        </div>
    );
}
