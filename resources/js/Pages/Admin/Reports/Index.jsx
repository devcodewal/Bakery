import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function Index({ reports }) {
    // Prepare Chart Data
    // Reverse for chronological order in chart (Oldest -> Newest)
    const chartData = [...reports].reverse();

    const data = {
        labels: chartData.map(r => `${r.month_name} ${r.year}`),
        datasets: [
            {
                label: 'Pendapatan',
                data: chartData.map(r => r.total_revenue),
                backgroundColor: '#3b82f6', // Blue-500
                borderRadius: 4,
                barThickness: 24, // Slightly thicker for monthly view
                hoverBackgroundColor: '#2563eb', // Blue-600
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1e293b',
                padding: 12,
                titleFont: { size: 13, family: "'Inter', sans-serif" },
                bodyFont: { size: 13, family: "'Inter', sans-serif" },
                displayColors: false,
                cornerRadius: 6,
                callbacks: {
                    label: function(context) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(context.parsed.y);
                        }
                        return label;
                    }
                }
            },
            title: {
                display: true,
                text: 'Grafik Pendapatan Bulanan',
                align: 'start',
                font: { size: 16, weight: 'bold', family: "'Inter', sans-serif" },
                color: '#111827',
                padding: { bottom: 20 }
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f1f5f9',
                    borderDash: [2, 2],
                },
                ticks: {
                    font: { size: 11, family: "'Inter', sans-serif" },
                    color: '#64748b',
                    callback: function(value) {
                        return 'Rp ' + new Intl.NumberFormat('id-ID', { notation: "compact", compactDisplay: "short" }).format(value);
                    }
                },
                border: { display: false }
            },
            x: {
                grid: { display: false },
                ticks: {
                    font: { size: 11, family: "'Inter', sans-serif" },
                    color: '#64748b',
                },
                border: { display: false }
            }
        }
    };

    return (
        <AdminLayout>
            <Head title="Laporan Bulanan" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Laporan Penjualan</h1>
                <p className="text-gray-600">Ringkasan kinerja penjualan per bulan.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg border text-emerald-600 bg-emerald-50 border-emerald-100">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Pendapatan</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">
                                Rp {new Intl.NumberFormat('id-ID').format(reports.reduce((acc, r) => acc + r.total_revenue, 0))}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg border text-blue-600 bg-blue-50 border-blue-100">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Total Pesanan</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">
                                {reports.reduce((acc, r) => acc + r.total_orders, 0)}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg border text-indigo-600 bg-indigo-50 border-indigo-100">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Pesanan Sukses</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">
                                {reports.reduce((acc, r) => acc + r.successful_orders, 0)}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg border text-rose-600 bg-rose-50 border-rose-100">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Pesanan Dibatalkan</p>
                            <h3 className="text-2xl font-bold text-gray-900 mt-1">
                                {reports.reduce((acc, r) => acc + r.cancelled_orders, 0)}
                            </h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chart Section */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-8">
                <div className="h-80">
                    <Bar options={options} data={data} />
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-900">Rincian Bulanan</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Bulan / Tahun</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Total Pesanan</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Sukses</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Dibatalkan</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Total Pendapatan</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {reports.length > 0 ? (
                                reports.map((report, index) => (
                                    <tr key={index} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                            {report.month_name} {report.year}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 text-right">
                                            {report.total_orders}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-emerald-600 text-right">
                                            {report.successful_orders}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-rose-600 text-right">
                                            {report.cancelled_orders}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                            Rp {new Intl.NumberFormat('id-ID').format(report.total_revenue)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <a
                                                href={route('export.orders.monthly', { month: report.month, year: report.year })}
                                                target="_blank"
                                                className="inline-flex items-center px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
                                            >
                                                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                                Excel
                                            </a>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500 italic">
                                        Belum ada data transaksi.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
