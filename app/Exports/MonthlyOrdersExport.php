<?php

namespace App\Exports;

use App\Models\Order;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class MonthlyOrdersExport implements FromCollection, WithHeadings, WithMapping, ShouldAutoSize, WithStyles
{
    protected $month;
    protected $year;

    public function __construct($month, $year)
    {
        $this->month = $month;
        $this->year = $year;
    }

    public function collection()
    {
        return Order::whereMonth('created_at', $this->month)
            ->whereYear('created_at', $this->year)
            ->with('user')
            ->get();
    }

    public function headings(): array
    {
        return [
            'ID Pesanan',
            'Nama Pelanggan',
            'Total Harga',
            'Status Pesanan',
            'Status Pembayaran',
            'Tanggal Pesanan',
        ];
    }

    public function map($order): array
    {
        $statusMap = [
            'pending' => 'Menunggu Pembayaran',
            'processing' => 'Diproses',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
        ];

        $paymentStatusMap = [
            'unpaid' => 'Belum Dibayar',
            'paid' => 'Lunas',
            'expired' => 'Kadaluarsa',
        ];

        return [
            $order->order_number ?? $order->id,
            $order->user->name ?? 'Tamu',
            'Rp ' . number_format($order->total_price, 0, ',', '.'),
            $statusMap[$order->status] ?? $order->status,
            $paymentStatusMap[$order->payment_status] ?? $order->payment_status,
            $order->created_at->format('d-m-Y H:i'),
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style the first row as bold text.
            1 => ['font' => ['bold' => true, 'size' => 12]],
        ];
    }
}
