<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function index()
    {
        // Aggregate monthly data
        $reports = Order::select(
            DB::raw('YEAR(created_at) as year'),
            DB::raw('MONTH(created_at) as month'),
            DB::raw('SUM(CASE WHEN status = "completed" THEN total_price ELSE 0 END) as total_revenue'),
            DB::raw('COUNT(*) as total_orders'),
            DB::raw('SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) as successful_orders'),
            DB::raw('SUM(CASE WHEN status = "cancelled" THEN 1 ELSE 0 END) as cancelled_orders')
        )
            ->groupBy('year', 'month')
            ->orderBy('year', 'desc')
            ->orderBy('month', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'year' => $item->year,
                    'month' => $item->month,
                    'month_name' => Carbon::create()->month($item->month)->locale('id')->monthName,
                    'total_revenue' => (int) $item->total_revenue,
                    'total_orders' => (int) $item->total_orders,
                    'successful_orders' => (int) $item->successful_orders,
                    'cancelled_orders' => (int) $item->cancelled_orders,
                ];
            });

        return Inertia::render('Admin/Reports/Index', [
            'reports' => $reports
        ]);
    }
}
