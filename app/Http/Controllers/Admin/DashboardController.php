<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        // Stats
        $totalRevenue = Order::where('status', 'completed')->sum('total_price');
        $totalOrders = Order::where('status', 'completed')->count();
        $pendingOrders = Order::where('status', 'pending')->count();
        $totalCustomers = User::where('role', 'customer')->count();
        $totalStock = Product::sum('stock');
        $activeProducts = Product::where('is_active', true)->count();
        $avgSales = $totalOrders > 0 ? $totalRevenue / $totalOrders : 0;

        // Sales Chart Data (Last 30 Days)
        $salesData = collect();
        $salesLabels = collect();
        for ($i = 29; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $salesLabels->push($date->format('d M'));
            $count = Order::where('status', 'completed')
                ->whereDate('created_at', $date)
                ->count();
            $salesData->push($count);
        }

        // Category Chart Data
        $categoryData = Category::withCount('products')->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalRevenue' => $totalRevenue,
                'totalOrders' => $totalOrders,
                'pendingOrders' => $pendingOrders,
                'totalCustomers' => $totalCustomers,
                'totalStock' => $totalStock,
                'activeProducts' => $activeProducts,
                'avgSales' => $avgSales,
            ],
            'charts' => [
                'sales' => [
                    'labels' => $salesLabels,
                    'data' => $salesData,
                ],
                'categories' => [
                    'labels' => $categoryData->pluck('name'),
                    'data' => $categoryData->pluck('products_count'),
                ],
            ]
        ]);
    }
}
