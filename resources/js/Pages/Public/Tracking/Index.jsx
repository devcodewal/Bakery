import React from 'react';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';

export default function Index({ initialResi, initialCourier, trackingData, recipientName }) {
    const { site_settings } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        resi: initialResi || '',
        courier: initialCourier || ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('tracking.check'));
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'delivered': return 'Selamat Menikmati!';
            case 'delivering': return 'Kurir Menuju Lokasi 🛵';
            case 'shipping': return 'Roti Dalam Perjalanan 🚚';
            case 'picked_up': return 'Dijemput Kurir';
            case 'arrived': return 'Sampai di Transit';
            default: return status ? status.replace('_', ' ').toUpperCase() : '-';
        }
    };

    // Helper to bold user name in notes
    const formatNote = (note, name) => {
        if (!note) return '';
        const regex = /((?:\[Penerima\]|\bPenerima\b))/gi;
        return note.split(regex).map((part, i) => {
            if (part.match(regex)) {
                return (
                    <span key={i} className="font-bold">{name || 'Penerima'}</span>
                );
            }
            return part;
        });
    };

    const getIconForStep = (note, status) => {
        const lowerNote = note.toLowerCase();

        // Delivered -> Checkmark (Cleaner look)
        if (lowerNote.includes('diterima') || status === 'delivered') return (
            <div className="bg-gray-900 p-1.5 rounded-full border-2 border-gray-900 text-white shadow-sm z-10 relative">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            </div>
        );

        // Courier / Driver -> Motorbike (Not lightning bolt)
        if (lowerNote.includes('kurir') || lowerNote.includes('diantar') || lowerNote.includes('driver')) return (
            <div className="bg-gray-100 p-1.5 rounded-full border-2 border-gray-400 text-gray-600 shadow-sm z-10 relative">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.828 12.172a4 4 0 015.656 0M3 13h18M5 13a2.5 2.5 0 000 5h14a2.5 2.5 0 000-5" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M19 18h.01M6.5 18a2.5 2.5 0 110-5 2.5 2.5 0 010 5zM16.5 18a2.5 2.5 0 110-5 2.5 2.5 0 010 5zM5 10l3-5h8l1 2.5M8 10h8l2 3M4 18h1" />
                </svg>
            </div>
        );

        // Shipping / Moving -> Truck
        if (lowerNote.includes('sicepat') || lowerNote.includes('jne') || lowerNote.includes('j&t') || lowerNote.includes('keluar') || lowerNote.includes('dikirim')) return (
            <div className="bg-gray-50 p-1.5 rounded-full border-2 border-gray-300 text-gray-500 shadow-sm z-10 relative">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 012-2v0a2 2 0 012 2m0 0a2 2 0 012 2v0a2 2 0 012-2m0 0a2 2 0 012 2v0a2 2 0 012-2" />
                </svg>
            </div>
        );

        // Warehouse / Manifest -> Box/Building
        if (lowerNote.includes('gudang') || lowerNote.includes('manifest') || lowerNote.includes('hubs')) return (
            <div className="bg-gray-100 p-1.5 rounded-full border-2 border-gray-400 text-gray-600 shadow-sm z-10 relative">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            </div>
        );

        // Default -> Dot
        return (
            <div className="bg-gray-50 p-1.5 rounded-full border-2 border-gray-300 text-gray-400 shadow-sm z-10 relative">
                <div className="w-4 h-4 rounded-full bg-gray-300"></div>
            </div>
        );
    };

    // If we have tracking data, show the "Simplified" view (Result Only)
    // If we have tracking data, show the "Simplified" view (Result Only)
    // DESIGN VARIATION: Premium "Nusantara Bread" Style
    if (trackingData && trackingData.success) {
        return (
            <Layout showBottomNav={false}>
                <Head title={`Lacak Paket: ${trackingData.waybill_id}`} />
                <div className="bg-gray-50 min-h-screen pb-safe font-sans">

                    {/* Navbar */}
                    <div className="bg-gray-900 sticky top-0 z-30 px-4 py-4 flex items-center shadow-md">
                        <Link href="/pesanan" className="p-2 -ml-2 text-white hover:bg-white/10 rounded-full transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </Link>
                        <h1 className="ml-2 text-lg font-bold text-white tracking-wide">Lacak Pesanan</h1>
                    </div>

                    {/* Hero Status Wrapper */}
                    <div className="bg-gray-900 pb-20 px-5 relative overflow-hidden">

                        {/* Current Status Highlight */}
                        <div className="relative z-10 mt-4 mb-2">
                            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Update Terkini</p>
                            <h2 className="text-3xl font-bold leading-tight mb-3 text-white">
                                {getStatusLabel(trackingData.status)}
                            </h2>
                            <p className="text-gray-300 text-sm leading-relaxed max-w-xs font-light">
                                {(trackingData.courier.history && trackingData.courier.history.length > 0)
                                    ? formatNote(trackingData.courier.history[0].note, recipientName)
                                    : 'Status pengiriman sedang diperbarui.'}
                            </p>
                        </div>
                    </div>

                    {/* Content Card */}
                    <div className="-mt-16 px-4 relative z-20 pb-10">
                        {/* Info Ribbon */}
                        <div className="bg-white rounded-xl shadow-lg p-5 flex items-center justify-between mb-5 border border-gray-100">
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Kurir Ekspedisi</p>
                                <p className="text-gray-900 font-bold text-lg">{trackingData.courier.name}</p>
                            </div>
                            <div className="h-10 w-px bg-gray-100 mx-4"></div>
                            <div className="text-right">
                                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">No. Resi</p>
                                <p className="text-gray-900 font-mono font-bold tracking-wide text-base">{trackingData.waybill_id}</p>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                                <h3 className="text-sm font-bold text-gray-800 uppercase tracking-widest">Riwayat Perjalanan</h3>
                            </div>
                            <div className="p-6">
                                <div className="space-y-0 relative border-l-2 border-dashed border-gray-200 ml-3 pl-8 pb-2">
                                    {trackingData.courier.history.map((step, index) => (
                                        <div key={index} className="relative mb-8 last:mb-0 group">
                                            {/* Custom Icon Wrapper */}
                                            <div className={`absolute -left-[51px] top-0.5 flex items-center justify-center bg-white py-1 transition-transform group-hover:scale-110`}>
                                                {getIconForStep(step.note, index === 0 ? trackingData.status : '')}
                                            </div>

                                            <div className="flex flex-col gap-1">
                                                <p className={`text-sm ${index === 0 ? 'font-bold text-gray-900' : 'text-gray-600'} leading-relaxed`}>
                                                    {formatNote(step.note, recipientName)}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-xs text-gray-500 font-medium font-mono">
                                                        {new Date(step.updated_at).toLocaleString('id-ID', {
                                                            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                                                        })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </Layout>
        );
    }

    // Default View (Search Form)
    return (
        <Layout>
            <Head title="Cek Resi Pengiriman" />

            {/* Hero Section */}
            <div className="relative bg-gray-900 h-[380px] flex items-center justify-center overflow-hidden">
                {/* Decorative Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gray-500/10 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gray-700/20 rounded-full -ml-10 -mb-10 blur-2xl pointer-events-none"></div>

                <div className="relative z-10 text-center px-6 -mt-10">
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-wide shadow-black drop-shadow-lg">
                        Lacak Pesanan
                    </h1>
                    <p className="text-gray-300 text-base md:text-lg max-w-xl mx-auto font-light leading-relaxed">
                        Pantau perjalanan kelezatan roti nusantara dari dapur kami hingga ke meja makan Anda.
                    </p>
                </div>
            </div>

            {/* Content Section with Floating Card */}
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-20 pb-24">
                {/* Search Form Card */}
                <div className="bg-white shadow-xl rounded-2xl p-6 md:p-10 border border-gray-100 mb-12">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid md:grid-cols-3 gap-5">
                            <div className="md:col-span-2">
                                <label htmlFor="resi" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Nomor Resi</label>
                                <input
                                    type="text"
                                    id="resi"
                                    value={data.resi}
                                    onChange={(e) => setData('resi', e.target.value)}
                                    placeholder="Contoh: JNE12345"
                                    className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-500/20 focus:border-gray-500 outline-none transition-all text-gray-900 placeholder-gray-400 font-mono text-sm"
                                />
                                {errors.resi && <p className="text-red-500 text-xs mt-1 ml-1">{errors.resi}</p>}
                            </div>
                            <div>
                                <label htmlFor="courier" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">Kurir</label>
                                <div className="relative">
                                    <select
                                        id="courier"
                                        value={data.courier}
                                        onChange={(e) => setData('courier', e.target.value)}
                                        className="w-full px-5 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-500/20 focus:border-gray-500 outline-none transition-all bg-white appearance-none text-gray-900 text-sm"
                                    >
                                        <option value="">Pilih Kurir</option>
                                        <option value="jne">JNE</option>
                                        <option value="jnt">J&T</option>
                                        <option value="sicepat">SiCepat</option>
                                        <option value="gojek">Gojek</option>
                                        <option value="grab">Grab</option>
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg disabled:opacity-70 flex items-center justify-center gap-2 uppercase tracking-wider text-sm"
                        >
                            {processing ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Mengecek...</span>
                                </>
                            ) : (
                                'Lacak Paket'
                            )}
                        </button>
                    </form>
                </div>

                {/* Tracking Result (Error Only - Success handled above) */}
                {trackingData && !trackingData.success && (
                    <div className="bg-white shadow-xl rounded-2xl p-8 text-center border border-red-100">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-50 mb-4">
                            <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-serif font-bold text-gray-900 mb-2">Data Tidak Ditemukan</h3>
                        <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
                            Maaf, kami tidak dapat menemukan data pengiriman untuk nomor resi tersebut. Mohon periksa kembali nomor resi Anda.
                        </p>
                    </div>
                )}
            </div>
        </Layout>
    );
}
