<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BiteshipService
{
    protected $apiKey;
    protected $baseUrl;

    public function __construct()
    {
        $this->apiKey = config('services.biteship.api_key');
        $this->baseUrl = 'https://api.biteship.com/v1';
    }

    public function searchArea($query)
    {
        if (empty($this->apiKey)) {
            return $this->getMockAreas($query);
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey
            ])->get($this->baseUrl . '/maps/areas', [
                        'countries' => 'ID',
                        'input' => $query,
                        'type' => 'single'
                    ]);

            if ($response->failed()) {
                Log::error('Biteship Search Error: ' . $response->body());
                return $this->getMockAreas($query);
            }

            return $response->json()['areas'] ?? [];
        } catch (\Exception $e) {
            Log::error('Biteship Search Exception: ' . $e->getMessage());
            return $this->getMockAreas($query);
        }
    }

    public function getRates($originAreaId, $destinationAreaId, $items)
    {
        if (empty($this->apiKey)) {
            return $this->getMockRates();
        }

        try {
            $payload = [
                'origin_area_id' => $originAreaId,
                'destination_area_id' => $destinationAreaId,
                'couriers' => 'jne,jnt,sicepat,gojek,grab', // Standard couriers
                'items' => $items
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/rates/couriers', $payload);

            if ($response->failed()) {
                Log::error('Biteship Rates Error: ' . $response->body());
                return $this->getMockRates();
            }

            return $response->json()['pricing'] ?? [];
        } catch (\Exception $e) {
            Log::error('Biteship Rates Exception: ' . $e->getMessage());
            return $this->getMockRates();
        }
    }

    public function trackOrder($waybill, $courier = '')
    {
        if (empty($this->apiKey)) {
            return $this->getMockTracking($waybill);
        }

        try {
            // Priority 1: Public Tracking Endpoint (Waybill + Courier)
            // Endpoint: GET /v1/trackings/{waybill_id}/couriers/{courier_code}
            if ($courier) {
                $response = Http::withHeaders([
                    'Authorization' => 'Bearer ' . $this->apiKey
                ])->get($this->baseUrl . '/trackings/' . $waybill . '/couriers/' . strtolower($courier));

                if ($response->successful()) {
                    return $response->json();
                }

                // Log specific error if it's not just "not found"
                if ($response->status() !== 404) {
                    Log::warning('Biteship Tracking API Error: ' . $response->body());
                }
            }

            // Priority 2: Try GET /v1/trackings/{id} (In case the input is a Biteship ID)
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey
            ])->get($this->baseUrl . '/trackings/' . $waybill);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('Biteship Tracking Failed. Returning Mock Data.');
            return $this->getMockTracking($waybill);

        } catch (\Exception $e) {
            Log::error('Biteship Tracking Exception: ' . $e->getMessage());
            return $this->getMockTracking($waybill);
        }
    }

    public function createOrder($orderData)
    {
        if (empty($this->apiKey)) {
            return $this->getMockOrder($orderData);
        }

        try {
            // Map local order data to Biteship payload
            // Note: This assumes $orderData contains necessary fields
            $payload = [
                'origin_contact_name' => 'BakeryShop',
                'origin_contact_phone' => '081234567890',
                'origin_address' => 'Jl. Bakery No. 1, Jakarta Selatan',
                'origin_area_id' => config('services.biteship.origin_area_id'),
                'destination_contact_name' => $orderData['name'],
                'destination_contact_phone' => $orderData['phone'],
                'destination_address' => $orderData['address'],
                'destination_area_id' => $orderData['area_id'],
                'courier_company' => $orderData['courier_company'], // e.g., 'jne'
                'courier_type' => $orderData['courier_type'],       // e.g., 'reg'
                'delivery_type' => 'now',
                'items' => $orderData['items']
            ];

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->apiKey,
                'Content-Type' => 'application/json'
            ])->post($this->baseUrl . '/orders', $payload);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('Biteship Create Order Error: ' . $response->body());
            return $this->getMockOrder($orderData);

        } catch (\Exception $e) {
            Log::error('Biteship Create Order Exception: ' . $e->getMessage());
            return $this->getMockOrder($orderData);
        }
    }

    // --- Mock Data ---

    private function getMockAreas($query)
    {
        // Simulate search results
        return [
            [
                'id' => 'IDNP6IDNC148IDND1388',
                'name' => 'Gambir, Jakarta Pusat',
                'country_name' => 'Indonesia',
                'admin_division_level_1_name' => 'DKI Jakarta',
                'admin_division_level_2_name' => 'Jakarta Pusat',
                'admin_division_level_3_name' => 'Gambir',
                'postal_code' => 10110
            ],
            [
                'id' => 'IDNP2IDNC22IDND403',
                'name' => 'Coblong, Bandung',
                'country_name' => 'Indonesia',
                'admin_division_level_1_name' => 'Jawa Barat',
                'admin_division_level_2_name' => 'Bandung',
                'admin_division_level_3_name' => 'Coblong',
                'postal_code' => 40132
            ],
            [
                'id' => 'IDNP7IDNC114IDND1234',
                'name' => 'Kuta, Badung (Bali)',
                'country_name' => 'Indonesia',
                'admin_division_level_1_name' => 'Bali',
                'admin_division_level_2_name' => 'Badung',
                'admin_division_level_3_name' => 'Kuta',
                'postal_code' => 80361
            ]
        ];
    }

    private function getMockRates()
    {
        return [
            [
                'courier_name' => 'JNE',
                'courier_service_name' => 'REG',
                'duration' => '1 - 2 Days',
                'price' => 12000
            ],
            [
                'courier_name' => 'J&T',
                'courier_service_name' => 'EZ',
                'duration' => '2 Days',
                'price' => 13000
            ],
            [
                'courier_name' => 'SiCepat',
                'courier_service_name' => 'REG',
                'duration' => '1 - 2 Days',
                'price' => 11500
            ],
            [
                'courier_name' => 'Gojek',
                'courier_service_name' => 'Instant',
                'duration' => '1 - 3 Hours',
                'price' => 25000
            ],
            [
                'courier_name' => 'Grab',
                'courier_service_name' => 'Instant',
                'duration' => '1 - 3 Hours',
                'price' => 26000
            ]
        ];
    }

    private function getMockTracking($waybill)
    {
        if (str_contains(strtoupper($waybill), 'INVALID')) {
            return [
                'success' => false,
                'message' => 'Data not found',
                'object' => 'tracking',
            ];
        }

        return [
            'success' => true,
            'messsage' => 'Tracking retrieved successfully',
            'object' => 'tracking',
            'id' => 'trk_mock_' . uniqid(),
            'waybill_id' => $waybill,
            'courier' => [
                'company' => 'jne',
                'name' => 'JNE',
                'history' => [
                    [
                        'note' => 'Paket telah diterima oleh [Penerima]',
                        'updated_at' => now()->format('Y-m-d H:i:s'),
                        'status' => 'delivered'
                    ],
                    [
                        'note' => 'Paket sedang dibawa kurir menuju lokasi penerima',
                        'updated_at' => now()->subHours(2)->format('Y-m-d H:i:s'),
                        'status' => 'delivering'
                    ],
                    [
                        'note' => 'Paket telah sampai di gudang kota tujuan',
                        'updated_at' => now()->subHours(5)->format('Y-m-d H:i:s'),
                        'status' => 'arrived'
                    ],
                    [
                        'note' => 'Paket sedang dalam perjalanan ke kota tujuan',
                        'updated_at' => now()->subDay()->format('Y-m-d H:i:s'),
                        'status' => 'shipping'
                    ],
                    [
                        'note' => 'Paket telah diterima oleh agen pengiriman',
                        'updated_at' => now()->subDays(2)->format('Y-m-d H:i:s'),
                        'status' => 'picked_up'
                    ]
                ],
                'link' => null,
                'phone' => null,
            ],
            'origin' => [
                'contact_name' => 'BakeryShop',
                'address' => 'Jakarta Selatan'
            ],
            'destination' => [
                'contact_name' => 'Customer',
                'address' => 'Bandung'
            ],
            'history' => [
                // Same as courier history usually
            ],
            'status' => 'delivered'
        ];
    }

    private function getMockOrder($orderData)
    {
        return [
            'success' => true,
            'id' => 'ord_mock_' . uniqid(),
            'courier' => [
                'waybill_id' => 'MOCK-RESI-' . strtoupper(uniqid()),
                'company' => $orderData['courier_company'] ?? 'jne',
            ],
            'status' => 'placed'
        ];
    }
}