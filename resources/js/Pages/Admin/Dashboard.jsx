import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    BanknotesIcon,
    ShoppingBagIcon,
    ClockIcon,
    UsersIcon,
    CubeIcon,
    ChartBarIcon
} from '@heroicons/react/24/outline';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

export default function Dashboard({ stats, charts }) {
    const cards = [
        { name: 'Total Pendapatan', value: `IDR ${parseInt(stats.totalRevenue).toLocaleString('id-ID')}`, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: BanknotesIcon },
        { name: 'Total Penjualan', value: stats.totalOrders, color: 'text-blue-600 bg-blue-50 border-blue-100', icon: ShoppingBagIcon },
        { name: 'Pesanan Pending', value: stats.pendingOrders, color: 'text-amber-600 bg-amber-50 border-amber-100', icon: ClockIcon },
        { name: 'Total Pelanggan', value: stats.totalCustomers, color: 'text-violet-600 bg-violet-50 border-violet-100', icon: UsersIcon },
        { name: 'Total Stok', value: stats.totalStock, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', icon: CubeIcon },
        { name: 'Rata-rata Order', value: `IDR ${parseInt(stats.avgSales).toLocaleString('id-ID')}`, color: 'text-pink-600 bg-pink-50 border-pink-100', icon: ChartBarIcon },
    ];

    const salesChartData = {
        labels: charts.sales.labels,
        datasets: [
            {
                label: 'Penjualan',
                data: charts.sales.data,
                backgroundColor: '#1e293b',
                hoverBackgroundColor: '#334155',
                borderRadius: 6,
                maxBarThickness: 35,
                barPercentage: 0.5,
            },
        ],
    };

    const salesChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1e293b',
                padding: 12,
                titleFont: { size: 13, weight: 'bold', family: "'Inter', sans-serif" },
                bodyFont: { size: 13, family: "'Inter', sans-serif" },
                displayColors: false,
                cornerRadius: 8,
                callbacks: {
                    label: (context) => `${context.parsed.y} Transaksi`
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: '#f1f5f9',
                    drawBorder: false,
                },
                ticks: {
                    font: { size: 11, family: "'Inter', sans-serif" },
                    color: '#94a3b8',
                    stepSize: 1,
                    padding: 10,
                },
                border: { display: false }
            },
            x: {
                grid: { display: false },
                ticks: {
                    font: { size: 11, family: "'Inter', sans-serif" },
                    color: '#64748b',
                    maxTicksLimit: 7,
                    padding: 5,
                },
                border: { display: false }
            }
        }
    };

    const categoryChartData = {
        labels: charts.categories.labels,
        datasets: [
            {
                data: charts.categories.data,
                backgroundColor: [
                    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#6366f1'
                ],
                borderWidth: 0,
                hoverOffset: 4,
            },
        ],
    };

    return (
        <AdminLayout title="Dashboard">
            <Head title="Admin Dashboard" />

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {cards.map((card) => (
                    <div key={card.name} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-gray-300 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-lg border ${card.color}`}>
                                <card.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500">{card.name}</p>
                                <h3 className="text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Sales Chart (Bar) */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-[420px] flex flex-col">
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-gray-900">Aktivitas Penjualan</h3>
                        <p className="text-sm text-gray-500">Volume transaksi harian</p>
                    </div>
                    <div className="flex-1 w-full min-h-0">
                        <Bar options={salesChartOptions} data={salesChartData} />
                    </div>
                </div>

                {/* Category Chart (Doughnut) */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-[420px] flex flex-col">
                    <div className="mb-2 text-center">
                        <h3 className="text-lg font-bold text-gray-900">Sebaran Kategori</h3>
                        <p className="text-sm text-gray-500">Proporsi produk per kategori</p>
                    </div>
                    <div className="flex-1 w-full min-h-0 flex items-center justify-center relative">
                        <Doughnut
                            data={categoryChartData}
                            options={{
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        position: 'bottom',
                                        labels: {
                                            usePointStyle: true,
                                            padding: 20,
                                            font: { size: 12, family: "'Inter', sans-serif" },
                                            color: '#64748b',
                                            boxWidth: 8
                                        }
                                    }
                                },
                                cutout: '75%',
                            }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none pb-10">
                            <div className="text-center">
                                <span className="block text-4xl font-bold text-gray-900">{charts.categories.data.reduce((a, b) => a + b, 0)}</span>
                                <span className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Total</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
