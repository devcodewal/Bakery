<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;

class OrderExportController extends Controller
{
    public function export(Request $request)
    {
        $key = $request->query('key');
        $ids = \Illuminate\Support\Facades\Cache::get($key);

        if (!$ids) {
            abort(404, 'Export expired or invalid.');
        }

        $orders = Order::whereIn('id', $ids)->get();
        $filename = 'Pesanan-' . date('Y-m-d') . '.csv';

        return $this->generateCsv($orders, $filename);
    }

    public function exportMonthly(Request $request)
    {
        try {
            $request->validate([
                'month' => 'required|integer|min:1|max:12',
                'year' => 'required|integer|min:2020|max:' . (date('Y') + 1),
            ]);

            $month = $request->query('month');
            $year = $request->query('year');

            $filename = 'Rekapan-Penjualan-' . date('F', mktime(0, 0, 0, $month, 10)) . '-' . $year . '.xlsx';

            return \Maatwebsite\Excel\Facades\Excel::download(new \App\Exports\MonthlyOrdersExport($month, $year), $filename);
        } catch (\Exception $e) {
            return 'Export Error: ' . $e->getMessage();
        }
    }
}
