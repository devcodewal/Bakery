<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        $startDate = Carbon::now()->subDays(29)->format('Y-m-d');
        $endDate = Carbon::now()->format('Y-m-d');

        $orderQuery = Order::whereBetween('created_at', [
            Carbon::parse($startDate)->startOfDay(),
            Carbon::parse($endDate)->endOfDay()
        ]);

        $totalRevenue = (clone $orderQuery)->where('status', 'completed')->sum('total_price');
        $totalOrders = (clone $orderQuery)->count();
        $pendingOrders = (clone $orderQuery)->where('status', 'pending')->count();
        $totalCustomers = User::where('role', 'customer')->count();
        
        $productQuery = Product::query();
        $totalStock = (clone $productQuery)->sum('stock');
        $activeProducts = (clone $productQuery)->where('is_active', true)->count();
        $avgSales = $totalOrders > 0 ? $totalRevenue / $totalOrders : 0;

        // Sales Chart Date Series
        $salesData = collect();
        $salesLabels = collect();
        
        $start = Carbon::parse($startDate);
        $end = Carbon::parse($endDate);
        if ($start->diffInDays($end) > 60) {
            $start = $end->copy()->subDays(60); 
        }

        for ($date = $start->copy(); $date->lte($end); $date->addDay()) {
            $salesLabels->push($date->format('d M y'));
            $count = (clone $orderQuery)
                ->where('status', 'completed')
                ->whereDate('created_at', $date)
                ->count();
            $salesData->push($count);
        }

        // Category Chart
        $categoryDataQuery = Category::withCount('products');
        $categoryData = $categoryDataQuery->get();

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
