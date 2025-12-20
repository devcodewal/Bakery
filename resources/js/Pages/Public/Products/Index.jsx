import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { ShoppingBagIcon, StarIcon, HeartIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartOutlineIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function Index({ products = { data: [], links: [] }, categories = [], filters = {}, wishlistedIds = [] }) {
    const { auth, cart_count, wishlist_count = 0 } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || '');
    const [wishlist, setWishlist] = useState(wishlistedIds);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/produk', { search, category: selectedCategory }, { preserveState: true });
    };

    const handleCategoryChange = (categorySlug) => {
        setSelectedCategory(categorySlug);
        router.get('/produk', { search, category: categorySlug }, { preserveState: true });
    };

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
            <Head title="Menu Kami" />

            {/* --- Header --- */}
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
                                    onClick={() => document.getElementById('user-dropdown-products').classList.toggle('hidden')}
                                    className="flex items-center gap-1 text-gray-700 font-medium text-sm hover:text-amber-600 transition-colors"
                                >
                                    {auth.user.name}
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div id="user-dropdown-products" className="hidden absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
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

            <div className="bg-white min-h-screen pt-14">
                {/* --- Search & Categories --- */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    {/* Search Input */}
                    <form onSubmit={handleSearch} className="relative w-full md:w-72 mb-4">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari produk..."
                            className="w-full bg-white border border-gray-300 hover:border-gray-400 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-full py-2.5 pl-10 pr-4 text-sm focus:outline-none transition-all shadow-sm"
                        />
                        <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </form>

                    {/* Categories: Pill Style */}
                    <div className="flex flex-wrap gap-2 overflow-x-auto pb-4 hide-scrollbar">
                        <button
                            onClick={() => handleCategoryChange('')}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${selectedCategory === ''
                                ? 'bg-black text-white shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            Semua
                        </button>
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                onClick={() => handleCategoryChange(category.slug)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${selectedCategory === category.slug
                                    ? 'bg-black text-white shadow-md'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {category.name}
                            </button>
                        ))}
                    </div>

                    {/* --- Product Grid --- */}
                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 md:gap-2">
                        {products.data.length > 0 ? (
                            products.data.map((product) => (
                                <Link
                                    key={product.id}
                                    href={`/produk/${product.slug}`}
                                    className="group block bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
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
                            ))
                        ) : (
                            <div className="col-span-full py-20 text-center">
                                <p className="text-gray-400 text-sm">Tidak ada produk ditemukan.</p>
                            </div>
                        )}
                    </div>

                    {/* --- Pagination --- */}
                    {products.links.length > 3 && (
                        <div className="mt-6 md:mt-16 mb-8 md:mb-4 flex justify-center items-center gap-1">
                            {products.prev_page_url ? (
                                <Link
                                    href={products.prev_page_url}
                                    className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 transition-all"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                    </svg>
                                </Link>
                            ) : (
                                <span className="w-9 h-9 flex items-center justify-center text-gray-300">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                    </svg>
                                </span>
                            )}

                            {products.links.filter(link => !isNaN(link.label)).map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${link.active
                                        ? 'bg-black text-white'
                                        : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}

                            {products.next_page_url ? (
                                <Link
                                    href={products.next_page_url}
                                    className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 transition-all"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            ) : (
                                <span className="w-9 h-9 flex items-center justify-center text-gray-300">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </span>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </Layout>
    );
}
