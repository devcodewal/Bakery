import React, { useState } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import BannerSlider from '@/Components/BannerSlider';
import { ShoppingBagIcon, ChevronRightIcon, StarIcon, HeartIcon, FireIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartOutlineIcon } from '@heroicons/react/24/outline';

export default function Home({ latestProducts, bestSellerProducts = [], categories, wishlistedIds = [], banners = [] }) {
    const { site_settings = {}, auth, cart_count, wishlist_count = 0 } = usePage().props;
    const [wishlist, setWishlist] = useState(wishlistedIds);

    const toggleWishlist = (e, productId) => {
        e.preventDefault();
        e.stopPropagation();

        if (!auth?.user) {
            window.location.href = '/masuk';
            return;
        }

        const isWishlisted = wishlist.includes(productId);
        if (isWishlisted) {
            setWishlist(wishlist.filter(id => id !== productId));
        } else {
            setWishlist([...wishlist, productId]);
        }

        router.post(`/favorit/${productId}/toggle`, {}, {
            preserveScroll: true,
            preserveState: true,
            only: ['wishlist_count'],
            onError: () => {
                if (isWishlisted) {
                    setWishlist([...wishlist, productId]);
                } else {
                    setWishlist(wishlist.filter(id => id !== productId));
                }
            }
        });
    };

    return (
        <Layout showNavbar={false}>
            <Head title="Beranda" />

            {/* --- 1. Header (Fixed) --- */}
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
                                    onClick={() => document.getElementById('user-dropdown-home').classList.toggle('hidden')}
                                    className="flex items-center gap-1 text-gray-700 font-medium text-sm hover:text-amber-600 transition-colors"
                                >
                                    {auth.user.name}
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div id="user-dropdown-home" className="hidden absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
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
                        <Link href={auth.user ? "/favorit" : "/masuk"} className="relative p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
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

            <main className="bg-white min-h-screen pb-24 pt-14">

                {/* --- 2. Hero Section: Combined Banner Slider (Settings Promo + Dynamic Banners) --- */}
                {(() => {
                    // Build combined banners array: Settings promo first, then dynamic banners
                    const allBanners = [];

                    // Add Settings promo as the first slide (if promo_image exists)
                    if (site_settings?.promo_image) {
                        allBanners.push({
                            id: 'settings-promo',
                            title: site_settings?.promo_title || 'Fresh Bread',
                            subtitle: site_settings?.promo_subtitle || 'Made Daily.',
                            badge: site_settings?.promo_badge || 'Exclusive Offer',
                            image: site_settings?.promo_image,
                            link_url: '/produk',
                            button_text: site_settings?.promo_button_text || 'Pesan Sekarang',
                        });
                    }

                    // Add dynamic banners from admin
                    if (banners && banners.length > 0) {
                        allBanners.push(...banners);
                    }

                    // If we have any banners, show slider
                    if (allBanners.length > 0) {
                        return <BannerSlider banners={allBanners} autoSlideInterval={5000} />;
                    }

                    // Fallback: Default static hero (no promo_image and no banners)
                    return (
                        <section className="px-4 md:px-12 py-8">
                            <div className="max-w-7xl mx-auto">
                                <div className="relative w-full h-[300px] md:h-[440px] rounded-[2.5rem] overflow-hidden shadow-2xl group cursor-pointer ring-1 ring-black/5">
                                    <img
                                        src="https://images.unsplash.com/photo-1517433670267-08bbd4be890f?q=80&w=2832&auto=format&fit=crop"
                                        alt="Promo Banner"
                                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-in-out"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                                    <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-14">
                                        <div className="max-w-3xl">
                                            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md text-white border border-white/30 text-[10px] md:text-xs font-bold uppercase tracking-wider mb-4 rounded-full">
                                                Exclusive Offer
                                            </span>
                                            <h2 className="text-3xl md:text-6xl font-black text-white leading-none mb-4 md:mb-5 tracking-tight drop-shadow-lg">
                                                Fresh Bread <br />
                                                <span className="text-amber-400">Made Daily.</span>
                                            </h2>
                                            <div className="flex items-center gap-4">
                                                <Link href="/produk" className="inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 font-bold rounded-full hover:bg-gray-100 active:scale-95 transition-all shadow-lg text-sm md:text-base">
                                                    <span>Pesan Sekarang</span>
                                                    <ShoppingBagIcon className="w-5 h-5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    );
                })()}

                {/* --- 3. Product Cards (Produk Terbaru) --- */}
                <section className="px-4 md:px-8 pb-2 md:pb-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-base font-bold text-gray-900 uppercase tracking-wide">Produk Terbaru</h3>
                            <Link href="/produk" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                                Lihat Semua
                                <ChevronRightIcon className="w-3 h-3" />
                            </Link>
                        </div>

                        {/* Grid: 3x2 mobile (6), 6x2 desktop (12) - Compact spacing */}
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5 md:gap-2">
                            {latestProducts && latestProducts.slice(0, 12).map((product, index) => (
                                <Link
                                    key={product.id}
                                    href={`/produk/${product.slug}`}
                                    className={`group block bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition-shadow ${index >= 6 ? 'hidden md:block' : ''}`}
                                >
                                    <div className="aspect-square bg-gray-50 overflow-hidden relative">
                                        <img
                                            src={product.image ? `/storage/${product.image}` : `https://placehold.co/200x200?text=${product.name}`}
                                            alt={product.name}
                                            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${product.stock === 0 ? 'opacity-50' : ''}`}
                                        />
                                        {product.stock === 0 && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                                <span className="bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded">
                                                    Habis
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-1.5 md:p-2">
                                        <h4 className="text-[10px] md:text-xs font-medium text-gray-800 line-clamp-2 leading-tight mb-0.5 group-hover:text-amber-600">
                                            {product.name}
                                        </h4>
                                        <p className="text-[10px] md:text-xs font-bold text-amber-600">
                                            Rp{new Intl.NumberFormat('id-ID').format(product.price)}
                                        </p>
                                        <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                                            {product.average_rating && (
                                                <>
                                                    <StarIcon className="w-3 h-3 text-amber-400" />
                                                    <span className="text-[10px] font-medium text-gray-600">{product.average_rating}</span>
                                                </>
                                            )}
                                            {product.total_sold > 0 && (
                                                <span className="text-[10px] text-gray-400">
                                                    {product.average_rating ? '• ' : ''}{product.total_sold} terjual
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* --- 4. Produk Terlaris (Best Sellers) --- */}
                {bestSellerProducts && bestSellerProducts.length > 0 && (
                    <section className="px-4 md:px-8 pb-8 md:pb-12">
                        <div className="max-w-7xl mx-auto">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-base font-bold text-gray-900 uppercase tracking-wide flex items-center gap-2">
                                    <FireIcon className="w-5 h-5 text-orange-500" />
                                    Produk Terlaris
                                </h3>
                                <Link href="/produk" className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600 hover:text-amber-700 transition-colors">
                                    Lihat Semua
                                    <ChevronRightIcon className="w-3 h-3" />
                                </Link>
                            </div>

                            {/* Grid: 3x2 mobile (6), 6x2 desktop (12) - Compact spacing */}
                            <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5 md:gap-2">
                                {bestSellerProducts.slice(0, 12).map((product, index) => (
                                    <Link
                                        key={product.id}
                                        href={`/produk/${product.slug}`}
                                        className={`group block bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition-shadow ${index >= 6 ? 'hidden md:block' : ''}`}
                                    >
                                        <div className="aspect-square bg-gray-50 overflow-hidden relative">
                                            <img
                                                src={product.image ? `/storage/${product.image}` : `https://placehold.co/200x200?text=${product.name}`}
                                                alt={product.name}
                                                className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${product.stock === 0 ? 'opacity-50' : ''}`}
                                            />
                                            {/* Badge Terlaris */}
                                            <div className="absolute top-1 left-1 bg-orange-500 text-white text-[8px] md:text-[10px] font-bold px-1.5 py-0.5 rounded">
                                                #{index + 1}
                                            </div>
                                            {product.stock === 0 && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                                    <span className="bg-red-500 text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded">
                                                        Habis
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-1.5 md:p-2">
                                            <h4 className="text-[10px] md:text-xs font-medium text-gray-800 line-clamp-2 leading-tight mb-0.5 group-hover:text-amber-600">
                                                {product.name}
                                            </h4>
                                            <p className="text-[10px] md:text-xs font-bold text-amber-600">
                                                Rp{new Intl.NumberFormat('id-ID').format(product.price)}
                                            </p>
                                            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                                                {product.average_rating && (
                                                    <>
                                                        <StarIcon className="w-3 h-3 text-amber-400" />
                                                        <span className="text-[10px] font-medium text-gray-600">{product.average_rating}</span>
                                                        <span className="text-[10px] text-gray-400">•</span>
                                                    </>
                                                )}
                                                <span className="text-[10px] text-gray-500">{product.total_sold} terjual</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

            </main>
        </Layout>
    );
}
