<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StockHistory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StockHistoryController extends Controller
{
    public function index(Request $request)
    {
        $query = StockHistory::with('product')->latest();

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('product', function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%");
            });
        }

        if ($request->has('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }

        $histories = $query->paginate(10)->withQueryString();

        return Inertia::render('Admin/StockHistory/Index', [
            'histories' => $histories,
            'filters' => $request->only(['search', 'type']),
        ]);
    }
}
