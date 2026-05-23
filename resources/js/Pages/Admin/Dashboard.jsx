import React from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import ReactApexChart from 'react-apexcharts';
import {
    BanknotesIcon,
    ShoppingBagIcon,
    ClockIcon,
    UsersIcon,
    CubeIcon,
    ChartBarIcon
} from '@heroicons/react/24/outline';

export default function Dashboard({ stats, charts }) {
    const formatCompactNumber = (num) => {
        const val = parseInt(num) || 0;
        if (val >= 1000000) return (val / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' JT';
        if (val >= 1000) return (val / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' K';
        return new Intl.NumberFormat('id-ID').format(val);
    };

    const cards = [
        { name: 'Total Pendapatan', value: `Rp ${formatCompactNumber(stats.totalRevenue)}`, color: 'text-emerald-600 bg-emerald-50 border-emerald-100', icon: BanknotesIcon },
        { name: 'Total Penjualan', value: stats.totalOrders, color: 'text-amber-600 bg-amber-50 border-amber-100', icon: ShoppingBagIcon },
        { name: 'Pesanan Pending', value: stats.pendingOrders, color: 'text-orange-600 bg-orange-50 border-orange-100', icon: ClockIcon },
        { name: 'Total Pelanggan', value: stats.totalCustomers, color: 'text-blue-600 bg-blue-50 border-blue-100', icon: UsersIcon },
        { name: 'Total Stok', value: stats.totalStock, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', icon: CubeIcon },
        { name: 'Rata-rata Order', value: `Rp ${formatCompactNumber(stats.avgSales)}`, color: 'text-purple-600 bg-purple-50 border-purple-100', icon: ChartBarIcon },
    ];

    // ApexChart Options: Sales (Interactive Drilldown)
    const salesChartOptions = {
        chart: {
            type: 'bar',
            fontFamily: "'Inter', sans-serif",
            toolbar: { show: false },
            events: {
                dataPointSelection: (event, chartContext, config) => {
                    // Drill-through feature: Navigate to Orders
                    router.get(route('admin.orders.index'));
                }
            }
        },
        plotOptions: { bar: { borderRadius: 4, horizontal: false } },
        dataLabels: { enabled: false },
        xaxis: { categories: charts.sales.labels },
        colors: ['#f59e0b'], // Amber 500
        tooltip: { theme: 'light' }
    };
    const salesSeries = [{ name: 'Penjualan', data: charts.sales.data }];

    // ApexChart Options: Categories Doughnut
    const catChartOptions = {
        chart: { type: 'donut', fontFamily: "'Inter', sans-serif" },
        labels: charts.categories.labels,
        plotOptions: { pie: { donut: { size: '70%' } } },
        dataLabels: { enabled: false },
        legend: { position: 'bottom' },
        colors: ['#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#6366f1']
    };
    const catSeries = charts.categories.data;

    return (
        <AdminLayout title="Dashboard BI">
            <Head title="BI Dashboard" />

            {/* Content to be exported */}
            <div className="print-area">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                    {cards.map((card) => (
                        <div key={card.name} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                <div className={`flex-shrink-0 p-3 rounded-xl border ${card.color}`}>
                                    <card.icon className="h-6 w-6" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide truncate">{card.name}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 mt-1">{card.value}</h3>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-[420px]">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Tren Penjualan (Interaktif)</h3>
                        <p className="text-sm text-gray-500 mb-6">Klik pada bar untuk melihat riwayat pesanan (Drill-through).</p>
                        <div className="h-[280px]">
                            {typeof window !== 'undefined' && (
                                <ReactApexChart options={salesChartOptions} series={salesSeries} type="bar" height="100%" />
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-[420px] flex flex-col">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 text-center">Sebaran Kategori</h3>
                        <div className="flex-1 flex items-center justify-center relative pb-6">
                            {typeof window !== 'undefined' && (
                                <div className="w-full h-full min-h-[250px]">
                                    <ReactApexChart options={catChartOptions} series={catSeries} type="donut" height="100%" />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </AdminLayout>
    );
}
