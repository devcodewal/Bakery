import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { HeartIcon, ShoppingCartIcon, StarIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartOutline } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

export default function Index({ wishlists = [] }) {

    const removeFromWishlist = (productId) => {
        router.post(`/favorit/${productId}/hapus`, {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Dihapus dari favorit');
            }
        });
    };

    const addToCart = (productId) => {
        router.post('/keranjang/tambah', { product_id: productId, quantity: 1 }, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Ditambahkan ke keranjang');
            }
        });
    };

    return (
        <Layout>
            <Head title="Favorit Saya" />

            <div className="bg-gray-50 min-h-screen pb-24">
                {/* Header */}
                <div className="sticky top-0 z-30 bg-white shadow-sm border-b border-gray-100">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
                        <Link href="/produk" className="p-1 -ml-1 text-gray-900 hover:bg-gray-100 rounded-full transition-colors md:hidden">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </Link>
                        <div className="flex items-center gap-2">
                            <HeartIcon className="w-5 h-5 text-red-500" />
                            <h1 className="text-lg font-bold text-gray-900">Favorit Saya</h1>
                        </div>
                        <span className="ml-auto text-sm text-gray-500">{wishlists.length} item</span>
                    </div>
                </div>

                {wishlists.length > 0 ? (
                    <div className="max-w-7xl mx-auto p-4">
                        {/* Product Grid - 3 mobile, 4 tablet, 6 desktop */}
                        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5 md:gap-2">
                            {wishlists.map(({ product }) => (
                                <div key={product.id} className="bg-white rounded-lg overflow-hidden border border-gray-100 group hover:shadow-md transition-shadow flex flex-col">
                                    {/* Image */}
                                    <Link href={`/produk/${product.slug}`} className="block aspect-square bg-gray-50 relative overflow-hidden">
                                        <img
                                            src={product.image ? `/storage/${product.image}` : 'https://placehold.co/300x300?text=Roti'}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        {/* Remove Button */}
                                        <button
                                            onClick={(e) => { e.preventDefault(); removeFromWishlist(product.id); }}
                                            className="absolute top-1.5 right-1.5 p-1.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-all"
                                        >
                                            <HeartIcon className="w-4 h-4 text-red-500" />
                                        </button>
                                    </Link>

                                    {/* Info */}
                                    <div className="p-1.5 md:p-2 flex flex-col flex-grow">
                                        <Link href={`/produk/${product.slug}`}>
                                            <h3 className="text-[10px] md:text-xs font-medium text-gray-800 line-clamp-2 leading-tight mb-0.5 group-hover:text-amber-600">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        {/* Price */}
                                        <p className="text-[10px] md:text-xs font-bold text-amber-600 mb-auto">
                                            Rp{new Intl.NumberFormat('id-ID').format(product.price)}
                                        </p>

                                        {/* Rating if exists */}
                                        {product.average_rating && (
                                            <div className="flex items-center gap-0.5 mt-0.5">
                                                <StarIcon className="w-3 h-3 text-amber-400" />
                                                <span className="text-[10px] text-gray-500">{product.average_rating}</span>
                                            </div>
                                        )}

                                        {/* Add to Cart Button - Compact */}
                                        <button
                                            onClick={() => addToCart(product.id)}
                                            disabled={product.stock <= 0}
                                            title={product.stock > 0 ? 'Tambah ke Keranjang' : 'Stok Habis'}
                                            className={`w-full py-1.5 mt-1.5 rounded text-[9px] md:text-[10px] font-bold flex items-center justify-center gap-1 transition-colors ${product.stock > 0
                                                ? 'bg-gray-900 text-white hover:bg-black'
                                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                }`}
                                        >
                                            <ShoppingCartIcon className="w-3 h-3" />
                                            <span className="hidden sm:inline">{product.stock > 0 ? '+ Keranjang' : 'Habis'}</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    /* Empty State */
                    <div className="flex flex-col items-center justify-center py-24 text-center px-6">
                        <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6">
                            <HeartOutline className="w-10 h-10 text-amber-300" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Belum ada favorit</h3>
                        <p className="text-sm text-gray-500 mb-8 max-w-xs mx-auto">
                            Simpan produk favoritmu dengan menekan ikon hati pada produk.
                        </p>
                        <Link
                            href="/produk"
                            className="px-8 py-3 bg-gray-900 text-white text-sm font-bold rounded-full hover:bg-black transition-colors"
                        >
                            Jelajahi Produk
                        </Link>
                    </div>
                )}
            </div>
        </Layout>
    );
}
