import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';

export default function OrdersIndex({ orders, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data, setData, post, processing } = useForm({
        status: '',
        tracking_number: '',
    });

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('admin.orders.index'), { search, status }, { preserveState: true, replace: true });
    };

    const handleStatusChange = (e) => {
        setStatus(e.target.value);
        router.get(route('admin.orders.index'), { search, status: e.target.value }, { preserveState: true, replace: true });
    };

    const openModal = (order) => {
        setSelectedOrder(order);
        setData({
            status: order.status,
            tracking_number: order.tracking_number || '',
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
    };

    const handleUpdateStatus = () => {
        post(route('admin.orders.update', selectedOrder.id), {
            onSuccess: () => closeModal(),
        });
    };

    return (
        <AdminLayout title="Daftar Pesanan">
            <Head title="Kelola Pesanan" />

            {/* Filters */}
            <div className="mb-6 flex gap-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Cari nomor pesanan atau nama pelanggan..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                    />
                    <button type="submit" className="px-6 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition">
                        Cari
                    </button>
                </form>
                <select
                    value={status}
                    onChange={handleStatusChange}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-amber-500 focus:border-amber-500"
                >
                    <option value="all">Semua Status</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped (Dikirim)</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order ID</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Pelanggan</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Total</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {orders.data.length > 0 ? (
                            orders.data.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.order_number}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{order.user ? order.user.name : 'Guest'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">IDR {parseInt(order.total_price).toLocaleString('id-ID')}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                                            order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-blue-100 text-blue-700'
                                            }`}>
                                            {order.status === 'pending' ? 'Pending' :
                                                order.status === 'processing' ? 'Processing' :
                                                    order.status === 'completed' ? 'Completed' :
                                                        order.status === 'cancelled' ? 'Cancelled' : order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString('id-ID')}</td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => openModal(order)}
                                            className="text-amber-600 hover:text-amber-800 text-sm font-medium"
                                        >
                                            Detail
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                    Tidak ada pesanan ditemukan.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-6 flex justify-center">
                <div className="flex gap-2">
                    {orders.links.map((link, i) => (
                        <Link
                            key={i}
                            href={link.url || '#'}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${link.active
                                ? 'bg-amber-600 text-white'
                                : !link.url
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                }`}
                        />
                    ))}
                </div>
            </div>

            {/* Order Detail Modal */}
            {isModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-fade-in-up max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
                            <h3 className="text-lg font-bold text-gray-900">Detail Pesanan: {selectedOrder.order_number}</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                <XMarkIcon className="h-6 w-6" />
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            {/* Customer & Order Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Informasi Pelanggan</h4>
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-lg">
                                                {selectedOrder.user ? selectedOrder.user.name.charAt(0).toUpperCase() : 'G'}
                                            </div>
                                            <div>
                                                <p className="text-gray-900 font-semibold">{selectedOrder.user ? selectedOrder.user.name : 'Guest'}</p>
                                                <p className="text-gray-500 text-sm">{selectedOrder.user ? selectedOrder.user.email : '-'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Alamat Pengiriman</h4>
                                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-700 space-y-2">
                                            {(() => {
                                                if (!selectedOrder.shipping_address) return 'Tidak ada alamat pengiriman.';
                                                const parts = selectedOrder.shipping_address.split('|');
                                                if (parts.length >= 3) {
                                                    return (
                                                        <>
                                                            <div className="font-semibold text-gray-900">{parts[0]}</div>
                                                            <div className="text-gray-600">{parts[1]}</div>
                                                            <div className="leading-relaxed">{parts[2]}</div>
                                                        </>
                                                    );
                                                }
                                                return selectedOrder.shipping_address;
                                            })()}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Status Pesanan</h4>
                                        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                                            <div className="mb-4">
                                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Status Saat Ini</label>
                                                <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${selectedOrder.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                    selectedOrder.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                        selectedOrder.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                            'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {selectedOrder.status === 'pending' ? 'Menunggu Pembayaran' :
                                                        selectedOrder.status === 'processing' ? 'Diproses' :
                                                            selectedOrder.status === 'completed' ? 'Selesai' :
                                                                selectedOrder.status === 'cancelled' ? 'Dibatalkan' : selectedOrder.status}
                                                </span>
                                                <p className="text-gray-400 text-xs mt-2">
                                                    Dibuat pada: {new Date(selectedOrder.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}
                                                </p>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Perbarui Status</label>
                                                <div className="relative">
                                                    <select
                                                        value={data.status}
                                                        onChange={(e) => setData('status', e.target.value)}
                                                        className="w-full appearance-none bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-amber-500 focus:border-amber-500 block p-2.5 pr-8"
                                                    >
                                                        <option value="pending">Menunggu Pembayaran (Pending)</option>
                                                        <option value="processing">Diproses (Processing)</option>
                                                        <option value="shipped">Dikirim (Shipped)</option>
                                                        <option value="completed">Selesai (Completed)</option>
                                                        <option value="cancelled">Dibatalkan (Cancelled)</option>
                                                    </select>
                                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-4">
                                                <label className="block text-xs font-medium text-gray-700 mb-1.5">Nomor Resi (Tracking Number)</label>
                                                <input
                                                    type="text"
                                                    value={data.tracking_number || ''}
                                                    onChange={(e) => setData('tracking_number', e.target.value)}
                                                    placeholder="Masukkan nomor resi..."
                                                    className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-amber-500 focus:border-amber-500 block p-2.5"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Order Items */}
                            <div>
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Item Pesanan</h4>
                                <div className="border border-gray-200 rounded-xl overflow-hidden">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50 border-b border-gray-200">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold text-gray-700">Produk</th>
                                                <th className="px-4 py-3 font-semibold text-gray-700 text-center">Qty</th>
                                                <th className="px-4 py-3 font-semibold text-gray-700 text-right">Harga</th>
                                                <th className="px-4 py-3 font-semibold text-gray-700 text-right">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {selectedOrder.items && selectedOrder.items.map((item) => (
                                                <tr key={item.id}>
                                                    <td className="px-4 py-3 text-gray-900">{item.product ? item.product.name : 'Produk Dihapus'}</td>
                                                    <td className="px-4 py-3 text-center text-gray-600">{item.quantity}</td>
                                                    <td className="px-4 py-3 text-right text-gray-600">IDR {parseInt(item.price).toLocaleString('id-ID')}</td>
                                                    <td className="px-4 py-3 text-right font-medium text-gray-900">IDR {parseInt(item.price * item.quantity).toLocaleString('id-ID')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-gray-50 font-bold">
                                            <tr>
                                                <td colSpan="3" className="px-4 py-3 text-right text-gray-900">Total</td>
                                                <td className="px-4 py-3 text-right text-amber-600">IDR {parseInt(selectedOrder.total_price).toLocaleString('id-ID')}</td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition text-sm font-medium"
                            >
                                Tutup
                            </button>
                            <button
                                onClick={handleUpdateStatus}
                                disabled={processing}
                                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition text-sm font-medium disabled:opacity-50 shadow-sm"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
