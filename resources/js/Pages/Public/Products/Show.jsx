import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import StarRating from '@/Components/StarRating';
import ReviewCard from '@/Components/ReviewCard';
import { toast } from 'react-hot-toast';
import {
    ShoppingBagIcon,
    MinusIcon,
    PlusIcon,
    HeartIcon as HeartOutline
} from '@heroicons/react/24/outline';
import { ShoppingBagIcon as ShoppingBagIconSolid, HeartIcon, StarIcon } from '@heroicons/react/24/solid';
import axios from 'axios';

export default function Show({ product, relatedProducts, reviews = [], isWishlisted = false, canReview = false, userReview = null }) {
    const { auth, cart_count, wishlist_count = 0 } = usePage().props;
    const [quantity, setQuantity] = useState(1);
    const [wishlisted, setWishlisted] = useState(isWishlisted);
    const [reviewList, setReviewList] = useState(reviews);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [showAllReviews, setShowAllReviews] = useState(false);

    // Sort reviews: rating 5 first, then by date
    const sortedReviews = [...reviewList].sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return new Date(b.created_at) - new Date(a.created_at);
    });
    const displayedReviews = showAllReviews ? sortedReviews : sortedReviews.slice(0, 3);

    const handleAddToCart = () => {
        router.post('/keranjang/tambah', {
            product_id: product.id,
            quantity: quantity
        }, {
            preserveScroll: true,
            onSuccess: () => toast.success('Ditambahkan ke keranjang'),
        });
    };

    const handleBuyNow = () => {
        if (!auth.user) {
            router.visit('/masuk');
            return;
        }
        // Direct checkout - only this product
        router.post('/keranjang/beli', {
            product_id: product.id,
            quantity: quantity
        });
    };

    const toggleWishlist = () => {
        if (!auth.user) {
            router.visit('/masuk');
            return;
        }

        const newWishlisted = !wishlisted;
        setWishlisted(newWishlisted);
        toast.success(newWishlisted ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit');

        router.post(`/favorit/${product.id}/toggle`, {}, {
            preserveScroll: true,
            preserveState: true,
            only: ['wishlist_count'],
            onError: () => {
                setWishlisted(!newWishlisted);
                toast.error('Gagal mengubah favorit');
            }
        });
    };

    const submitReview = async (e) => {
        e.preventDefault();
        if (!auth.user) {
            router.visit('/masuk');
            return;
        }

        setSubmitting(true);
        try {
            const response = await axios.post(`/produk/${product.slug}/ulasan`, {
                rating: reviewRating,
                comment: reviewComment,
            });

            setReviewList([response.data.review, ...reviewList]);
            setShowReviewForm(false);
            setReviewComment('');
            setReviewRating(5);
            toast.success(response.data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Gagal mengirim ulasan');
        } finally {
            setSubmitting(false);
        }
    };

    const deleteReview = async (review) => {
        if (!confirm('Hapus ulasan ini?')) return;

        try {
            await axios.post(`/ulasan/${review.id}/hapus`);
            setReviewList(reviewList.filter(r => r.id !== review.id));
            toast.success('Ulasan dihapus');
        } catch (error) {
            toast.error('Gagal menghapus ulasan');
        }
    };

    // Edit review state
    const [editingReview, setEditingReview] = useState(null);
    const [editRating, setEditRating] = useState(5);
    const [editComment, setEditComment] = useState('');

    const startEditReview = (review) => {
        setEditingReview(review);
        setEditRating(review.rating);
        setEditComment(review.comment || '');
    };

    const cancelEditReview = () => {
        setEditingReview(null);
        setEditRating(5);
        setEditComment('');
    };

    const updateReview = async (e) => {
        e.preventDefault();
        if (!editingReview) return;

        setSubmitting(true);
        try {
            const response = await axios.post(`/ulasan/${editingReview.id}/update`, {
                rating: editRating,
                comment: editComment,
            });

            setReviewList(reviewList.map(r =>
                r.id === editingReview.id ? response.data.review : r
            ));
            setEditingReview(null);
            toast.success(response.data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Gagal mengupdate ulasan');
        } finally {
            setSubmitting(false);
        }
    };

    const averageRating = reviewList.length > 0
        ? (reviewList.reduce((acc, r) => acc + r.rating, 0) / reviewList.length).toFixed(1)
        : null;

    return (
        <Layout showNavbar={false} showBottomNav={false}>
            <Head title={product.name} />

            {/* --- Header: Clean Brand Focus (Same as Home) --- */}
            <header className="sticky top-0 z-50 bg-white shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07)] border-b border-gray-100 hidden md:block">
                <div className="max-w-7xl mx-auto px-4 md:px-8 h-[70px] flex items-center justify-between">
                    <Link href="/" className="flex-shrink-0 group">
                        <h1 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight transition-colors">
                            Nusantara Bread <span className="text-amber-500">Atelier.</span>
                        </h1>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Link href={auth.user ? "/favorit" : "/masuk"} className="relative p-2.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
                            <HeartIcon className="w-6 h-6" />
                            {Number(wishlist_count) > 0 && (
                                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full ring-2 ring-white">
                                    {wishlist_count}
                                </span>
                            )}
                        </Link>
                        <Link href="/keranjang" className="relative p-2.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-full transition-all">
                            <ShoppingBagIconSolid className="w-6 h-6" />
                            {Number(cart_count) > 0 && (
                                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full ring-2 ring-white">
                                    {cart_count}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {/* --- Mobile Header: Clean Floating --- */}
            <div className="md:hidden fixed top-0 w-full z-50 px-4 py-4 flex justify-between items-center pointer-events-none">
                <Link href="/produk" className="pointer-events-auto w-10 h-10 bg-white/90 backdrop-blur-md shadow-md rounded-full flex items-center justify-center text-gray-900">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                </Link>
                <div className="flex items-center gap-2 pointer-events-auto">
                    <Link href="/keranjang" className="relative w-10 h-10 bg-white/90 backdrop-blur-md shadow-md rounded-full flex items-center justify-center text-gray-900">
                        <ShoppingBagIconSolid className="w-5 h-5" />
                        {Number(cart_count) > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border border-white">
                                {cart_count}
                            </span>
                        )}
                    </Link>
                </div>
            </div>

            {/* --- Main Content: Clean White Atelier Theme --- */}
            <main className="min-h-screen bg-white text-gray-900 font-sans pb-32 md:pb-24">

                <div className="max-w-7xl mx-auto px-0 md:px-8 md:pt-8">
                    <div className="lg:grid lg:grid-cols-12 lg:gap-16 lg:items-start">

                        {/* --- LEFT: Image (Circular Premium Style) --- */}
                        <div className="lg:col-span-7 relative flex items-center justify-center py-8 lg:py-0">
                            {/* Background Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 via-orange-50/30 to-transparent"></div>

                            {/* Circular Product Container */}
                            <div className="relative group">
                                {/* Inner Glow */}
                                <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 opacity-50 blur-sm"></div>

                                {/* Product Image */}
                                <div className="relative w-72 h-72 md:w-[400px] md:h-[400px] rounded-full overflow-hidden ring-8 ring-amber-200 shadow-2xl">
                                    <img
                                        src={product.image ? `/storage/${product.image}` : `https://placehold.co/400x400?text=${product.name}`}
                                        alt={product.name}
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>

                                {/* Floating Badge (optional category) */}
                                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-white rounded-full shadow-lg border border-amber-100">
                                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                                        {product.category?.name || 'Premium'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* --- RIGHT: Content (Modern Minimalist) --- */}
                        <div className="lg:col-span-5 relative z-10 px-6 pt-8 lg:px-0 lg:pt-4 flex flex-col h-full">

                            <div className="mb-8">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold uppercase tracking-wider">
                                        {product.category?.name || 'Menu'}
                                    </span>
                                    {product.stock <= 5 && product.stock > 0 && (
                                        <span className="text-xs font-bold text-red-500 uppercase tracking-wider">
                                            Hampir Habis
                                        </span>
                                    )}
                                </div>

                                <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight mb-2">
                                    {product.name}
                                </h1>

                                {/* Rating Display */}
                                {averageRating && (
                                    <div className="flex items-center gap-2 mb-4">
                                        <StarRating rating={Math.round(parseFloat(averageRating))} size="sm" />
                                        <span className="text-sm font-semibold text-gray-700">{averageRating}</span>
                                        <span className="text-sm text-gray-500">({reviewList.length} ulasan)</span>
                                    </div>
                                )}

                                <div className="text-2xl font-bold text-gray-900 mb-6">
                                    Rp {new Intl.NumberFormat('id-ID').format(product.price)}
                                </div>

                                <p className="text-gray-500 leading-relaxed text-sm md:text-base text-justify">
                                    {product.description || 'Roti segar dengan bahan premium pilihan.'}
                                </p>
                            </div>

                            {/* Desktop Actions - Shopee Style */}
                            <div className="hidden lg:block bg-gray-50 border border-gray-100 p-6 rounded-2xl">
                                <div className="flex items-center justify-between mb-6">
                                    <span className="font-bold text-gray-900">Jumlah</span>
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 bg-white border border-gray-200 px-2 py-1.5 rounded-lg shadow-sm">
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                disabled={quantity <= 1}
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                <MinusIcon className="w-4 h-4" />
                                            </button>
                                            <span className="font-bold text-gray-900 w-8 text-center">{quantity}</span>
                                            <button
                                                onClick={() => setQuantity(Math.min(Math.max(1, product.stock), quantity + 1))}
                                                disabled={product.stock <= 0 || quantity >= product.stock}
                                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-100 rounded disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                <PlusIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <span className="text-sm text-gray-500">Stok: {product.stock}</span>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                    {/* Wishlist Button */}
                                    <button
                                        onClick={toggleWishlist}
                                        className={`w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-xl border-2 transition-all ${wishlisted
                                            ? 'border-red-500 bg-red-50 text-red-500'
                                            : 'border-gray-200 text-gray-400 hover:border-gray-400 hover:text-gray-600'
                                            }`}
                                    >
                                        {wishlisted ? (
                                            <HeartIcon className="w-6 h-6" />
                                        ) : (
                                            <HeartOutline className="w-6 h-6" />
                                        )}
                                    </button>

                                    {/* Add to Cart Button */}
                                    <button
                                        onClick={handleAddToCart}
                                        disabled={product.stock <= 0}
                                        className="flex-1 h-12 bg-white border-2 border-amber-500 text-amber-600 font-bold rounded-xl hover:bg-amber-50 transition-all flex items-center justify-center gap-2 whitespace-nowrap disabled:border-gray-300 disabled:text-gray-400"
                                    >
                                        <ShoppingBagIcon className="w-5 h-5 flex-shrink-0" />
                                        <span>+ Keranjang</span>
                                    </button>

                                    {/* Buy Now Button */}
                                    <button
                                        onClick={handleBuyNow}
                                        disabled={product.stock <= 0}
                                        className="flex-1 h-12 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all flex items-center justify-center gap-2 shadow-lg whitespace-nowrap disabled:from-gray-300 disabled:to-gray-400"
                                    >
                                        <span>Beli Sekarang</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- Reviews Section --- */}
                    <div id="ulasan" className="mt-12 md:mt-20 px-4 md:px-0 pb-8 scroll-mt-20">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-900">
                                Ulasan Produk
                                {reviewList.length > 0 && (
                                    <span className="ml-2 text-sm font-normal text-gray-500">({reviewList.length})</span>
                                )}
                            </h3>
                            {averageRating && (
                                <div className="flex items-center gap-1">
                                    <StarIcon className="w-5 h-5 text-amber-400" />
                                    <span className="font-bold text-gray-900">{averageRating}</span>
                                </div>
                            )}
                        </div>

                        {/* Review Form */}
                        {auth.user && canReview && !userReview && (
                            <div className="bg-gray-50 rounded-2xl p-4 md:p-6 mb-6 border border-gray-100">
                                {!showReviewForm ? (
                                    <button
                                        onClick={() => setShowReviewForm(true)}
                                        className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 font-medium hover:border-gray-400 hover:text-gray-900 transition-colors"
                                    >
                                        + Tulis Ulasan
                                    </button>
                                ) : (
                                    <form onSubmit={submitReview}>
                                        <div className="mb-4">
                                            <label className="block text-sm font-semibold text-gray-900 mb-2">Rating</label>
                                            <StarRating rating={reviewRating} onRate={setReviewRating} readonly={false} size="lg" />
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-sm font-semibold text-gray-900 mb-2">Komentar (opsional)</label>
                                            <textarea
                                                value={reviewComment}
                                                onChange={(e) => setReviewComment(e.target.value)}
                                                placeholder="Bagikan pengalamanmu dengan produk ini..."
                                                rows={3}
                                                className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                                            />
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setShowReviewForm(false)}
                                                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={submitting}
                                                className="px-6 py-2 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-black disabled:opacity-50 transition-colors"
                                            >
                                                {submitting ? 'Mengirim...' : 'Kirim Ulasan'}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Reviews List */}
                        {reviewList.length > 0 ? (
                            <div className="space-y-4">
                                {displayedReviews.map((review) => (
                                    editingReview?.id === review.id ? (
                                        // Edit Form Inline
                                        <div key={review.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                            <form onSubmit={updateReview}>
                                                <div className="mb-4">
                                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Rating</label>
                                                    <StarRating rating={editRating} onRate={setEditRating} readonly={false} size="lg" />
                                                </div>
                                                <div className="mb-4">
                                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Komentar</label>
                                                    <textarea
                                                        value={editComment}
                                                        onChange={(e) => setEditComment(e.target.value)}
                                                        placeholder="Bagikan pengalamanmu..."
                                                        rows={3}
                                                        className="w-full p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                                                    />
                                                </div>
                                                <div className="flex gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={cancelEditReview}
                                                        className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
                                                    >
                                                        Batal
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        disabled={submitting}
                                                        className="px-6 py-2 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-black disabled:opacity-50 transition-colors"
                                                    >
                                                        {submitting ? 'Menyimpan...' : 'Simpan'}
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    ) : (
                                        <ReviewCard
                                            key={review.id}
                                            review={review}
                                            isOwner={auth.user?.id === review.user_id}
                                            onEdit={startEditReview}
                                            onDelete={deleteReview}
                                        />
                                    )
                                ))}

                                {/* Lihat Selengkapnya Button */}
                                {!showAllReviews && reviewList.length > 3 && (
                                    <button
                                        onClick={() => setShowAllReviews(true)}
                                        className="w-full py-3 border border-gray-200 rounded-xl text-amber-600 font-medium hover:bg-amber-50 hover:border-amber-300 transition-all flex items-center justify-center gap-2"
                                    >
                                        <span>Lihat Semua Ulasan ({reviewList.length})</span>
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                )}

                                {showAllReviews && reviewList.length > 3 && (
                                    <button
                                        onClick={() => setShowAllReviews(false)}
                                        className="w-full py-3 border border-gray-200 rounded-xl text-gray-600 font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
                                    >
                                        <span>Sembunyikan</span>
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-gray-500">
                                <p className="mb-1">Belum ada ulasan untuk produk ini.</p>
                                {auth.user && canReview && (
                                    <p className="text-sm">Jadilah yang pertama memberikan ulasan!</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* --- Related Products (Shopee Style) --- */}
                    {relatedProducts && relatedProducts.length > 0 && (
                        <div className="mt-8 md:mt-12 pb-2 md:pb-8">
                            <div className="px-4 md:px-0">
                                <h3 className="text-base font-bold text-gray-900 mb-4 uppercase tracking-wide">Kamu Mungkin Juga Suka</h3>
                            </div>
                            {/* Grid: 3x2 mobile (6), 6x2 desktop (12) - Compact spacing */}
                            <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5 md:gap-2 px-4 md:px-0">
                                {relatedProducts.slice(0, 12).map((related, index) => (
                                    <Link
                                        key={related.id}
                                        href={`/produk/${related.slug}`}
                                        className={`group block bg-white rounded-lg border border-gray-100 overflow-hidden hover:shadow-md transition-shadow ${index >= 6 ? 'hidden md:block' : ''}`}
                                    >
                                        <div className="aspect-square bg-gray-50 overflow-hidden">
                                            <img
                                                src={related.image ? `/storage/${related.image}` : `https://placehold.co/200x200?text=${related.name}`}
                                                alt={related.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <div className="p-1.5 md:p-2">
                                            <h4 className="text-[10px] md:text-xs font-medium text-gray-800 line-clamp-2 leading-tight mb-0.5 group-hover:text-amber-600">
                                                {related.name}
                                            </h4>
                                            <p className="text-[10px] md:text-xs font-bold text-amber-600">
                                                Rp{new Intl.NumberFormat('id-ID').format(related.price)}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>


            {/* --- Mobile-Only Sticky Bottom Bar --- */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
                {/* Price Bar */}
                <div className="px-4 py-2 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
                    <div className="max-w-7xl mx-auto flex items-center justify-between">
                        <span className="text-xs text-gray-600">Total Harga</span>
                        <span className="text-lg font-bold text-amber-600">
                            Rp {new Intl.NumberFormat('id-ID').format(product.price * quantity)}
                        </span>
                    </div>
                </div>

                {/* Action Bar */}
                <div className="max-w-7xl mx-auto flex items-center gap-2 md:gap-3 p-3 pb-6 md:pb-4 safe-area-pb">
                    {/* Add to Cart Button */}
                    <button
                        onClick={handleAddToCart}
                        disabled={product.stock <= 0}
                        className="flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-lg border border-gray-200 hover:border-amber-500 hover:bg-amber-50 transition-all disabled:opacity-50"
                    >
                        <ShoppingBagIcon className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
                        <span className="hidden md:block text-[10px] text-gray-500 mt-0.5">Keranjang</span>
                    </button>

                    {/* Wishlist Button */}
                    <button
                        onClick={toggleWishlist}
                        className="flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-lg border border-gray-200 hover:border-red-400 hover:bg-red-50 transition-all"
                    >
                        {wishlisted ? (
                            <HeartIcon className="w-5 h-5 md:w-6 md:h-6 text-red-500" />
                        ) : (
                            <HeartOutline className="w-5 h-5 md:w-6 md:h-6 text-gray-500" />
                        )}
                        <span className="hidden md:block text-[10px] text-gray-500 mt-0.5">Favorit</span>
                    </button>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-1 bg-gray-100 px-1.5 md:px-2 py-1 md:py-1.5 rounded-lg">
                        <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            disabled={quantity <= 1}
                            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-700 disabled:opacity-30"
                        >
                            <MinusIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        </button>
                        <span className="font-bold text-gray-900 w-6 md:w-8 text-center text-sm md:text-base">{quantity}</span>
                        <button
                            onClick={() => setQuantity(Math.min(Math.max(1, product.stock), quantity + 1))}
                            disabled={product.stock <= 0 || quantity >= product.stock}
                            className="w-8 h-8 md:w-9 md:h-9 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-700 disabled:opacity-30"
                        >
                            <PlusIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                        </button>
                    </div>

                    {/* Buy Now Button */}
                    <button
                        onClick={handleBuyNow}
                        disabled={product.stock <= 0}
                        className="flex-1 h-12 md:h-14 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold rounded-lg flex items-center justify-center gap-2 shadow-lg disabled:from-gray-300 disabled:to-gray-400 transition-all"
                    >
                        <ShoppingBagIconSolid className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="text-sm md:text-base">Beli Sekarang</span>
                    </button>
                </div>
            </div>

        </Layout>
    );
}
