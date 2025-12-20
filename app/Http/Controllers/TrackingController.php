<?php

namespace App\Http\Controllers;

use App\Services\BiteshipService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Order;

class TrackingController extends Controller
{
    protected $biteship;

    public function __construct(BiteshipService $biteship)
    {
        $this->biteship = $biteship;
    }

    public function index(Request $request)
    {
        $trackingData = null;
        $recipientName = null;

        if ($request->has(['resi', 'courier'])) {
            $trackingData = $this->biteship->trackOrder($request->resi, $request->courier);

            // Find order to get Recipient Name
            $order = Order::where('tracking_number', $request->resi)->first();
            if ($order) {
                // Parse shipping address snapshot if available, or fallback to user
                if ($order->shipping_address) {
                    $address = json_decode($order->shipping_address, true);
                    $recipientName = $address['name'] ?? null;
                }

                if (!$recipientName && $order->user) {
                    $recipientName = $order->user->name;
                }
            }
        }

        return Inertia::render('Public/Tracking/Index', [
            'initialResi' => $request->resi,
            'initialCourier' => $request->courier,
            'trackingData' => $trackingData,
            'recipientName' => $recipientName ?? 'Pelanggan'
        ]);
    }

    public function track(Request $request)
    {
        $request->validate([
            'resi' => 'required|string',
            'courier' => 'nullable|string'
        ]);

        // Just redirect to index with params
        return to_route('tracking.index', [
            'resi' => $request->resi,
            'courier' => $request->courier
        ]);
    }

    public function getTrace(Request $request)
    {
        $resi = $request->query('resi');
        $courier = $request->query('courier');

        if (!$resi) {
            return response()->json(['success' => false, 'message' => 'Resi is required']);
        }

        $trackingData = $this->biteship->trackOrder($resi, $courier);

        return response()->json($trackingData);
    }
}
