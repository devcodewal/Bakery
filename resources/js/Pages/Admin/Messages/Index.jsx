import React, { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { TrashIcon, EyeIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function MessagesIndex({ messages }) {
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [isReplying, setIsReplying] = useState(false);
    const [messageToDelete, setMessageToDelete] = useState(null);
    const { data, setData, post, processing, reset, errors } = useForm({
        reply: '',
    });

    const confirmDelete = (message) => {
        setMessageToDelete(message);
    };

    const proceedDelete = () => {
        if (messageToDelete) {
            router.delete(route('admin.messages.destroy', messageToDelete.id), {
                onSuccess: () => setMessageToDelete(null),
            });
        }
    };

    const handleReply = (e) => {
        e.preventDefault();
        post(route('admin.messages.reply', selectedMessage.id), {
            onSuccess: () => {
                setIsReplying(false);
                reset();
                setSelectedMessage(null);
            },
        });
    };

    const closeModal = () => {
        setSelectedMessage(null);
        setIsReplying(false);
        reset();
    };

    return (
        <AdminLayout title="Pesan Masuk">
            <Head title="Pesan Masuk" />

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nama</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subjek</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal</th>
                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {messages.data.length > 0 ? (
                            messages.data.map((message) => (
                                <tr key={message.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{message.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{message.email}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600 truncate max-w-xs">{message.subject || 'Tanpa Subjek'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(message.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => setSelectedMessage(message)}
                                            className="p-1 text-blue-600 hover:bg-blue-50 rounded transition"
                                            title="Lihat Detail"
                                        >
                                            <EyeIcon className="h-5 w-5" />
                                        </button>
                                        <button
                                            onClick={() => confirmDelete(message)}
                                            className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                                            title="Hapus"
                                        >
                                            <TrashIcon className="h-5 w-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                    Belum ada pesan masuk.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                        Menampilkan {messages.from || 0} sampai {messages.to || 0} dari {messages.total} pesan
                    </div>
                    <div className="flex gap-1">
                        {messages.links.map((link, i) => (
                            <button
                                key={i}
                                onClick={() => link.url && router.get(link.url)}
                                disabled={!link.url}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`px-3 py-1 rounded-md text-sm transition ${link.active
                                    ? 'bg-amber-600 text-white'
                                    : !link.url
                                        ? 'text-gray-400 cursor-not-allowed'
                                        : 'text-gray-600 hover:bg-gray-100'
                                    }`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Detail Modal */}
            {selectedMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-fade-in-up max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 sticky top-0 z-10">
                            <h3 className="text-lg font-bold text-gray-900">Detail Pesan</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                                <XMarkIcon className="h-6 w-6" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase">Pengirim</label>
                                    <p className="text-sm font-medium text-gray-900">{selectedMessage.name}</p>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 uppercase">Email</label>
                                    <p className="text-sm text-gray-600">{selectedMessage.email}</p>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase">Subjek</label>
                                <p className="text-sm font-medium text-gray-900">{selectedMessage.subject || 'Tanpa Subjek'}</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Isi Pesan</label>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedMessage.message}</p>
                            </div>
                            <div className="text-right text-xs text-gray-400">
                                Diterima pada: {new Date(selectedMessage.created_at).toLocaleString('id-ID')}
                            </div>

                            {/* Reply Section */}
                            {isReplying ? (
                                <form onSubmit={handleReply} className="mt-4 pt-4 border-t border-gray-100 animate-fade-in">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Balasan Anda</label>
                                    <textarea
                                        rows="4"
                                        className="w-full rounded-lg border-gray-300 focus:border-amber-500 focus:ring-amber-500 shadow-sm"
                                        placeholder="Tulis balasan Anda di sini..."
                                        value={data.reply}
                                        onChange={e => setData('reply', e.target.value)}
                                        required
                                    ></textarea>
                                    {errors.reply && <p className="text-red-500 text-xs mt-1">{errors.reply}</p>}
                                    <div className="flex justify-end gap-2 mt-3">
                                        <button
                                            type="button"
                                            onClick={() => setIsReplying(false)}
                                            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
                                        >
                                            Batal
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition text-sm font-medium disabled:opacity-50"
                                        >
                                            {processing ? 'Mengirim...' : 'Kirim Balasan'}
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
                                    <button
                                        onClick={() => setIsReplying(true)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                                    >
                                        Balas Pesan
                                    </button>
                                </div>
                            )}
                        </div>
                        {!isReplying && (
                            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                                <button
                                    onClick={closeModal}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm font-medium"
                                >
                                    Tutup
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {messageToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
                        <div className="p-6 text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <TrashIcon className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Hapus Pesan?</h3>
                            <p className="text-sm text-gray-500 mb-6">
                                Apakah Anda yakin ingin menghapus pesan dari <strong>{messageToDelete.name}</strong>?
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={() => setMessageToDelete(null)}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm font-medium"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={proceedDelete}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                                >
                                    Ya, Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
