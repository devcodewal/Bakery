<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Konfirmasi Pesanan</title>
</head>

<body
    style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f3f4f6; line-height: 1.5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 32px 16px;">
        <tr>
            <td align="center">
                <table width="100%" cellpadding="0" cellspacing="0"
                    style="max-width: 480px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">

                    <!-- Header -->
                    <tr>
                        <td style="background-color: #f59e0b; padding: 24px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 600;">Nusantara Bread
                                Atelier</h1>
                        </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                        <td style="padding: 32px 24px;">

                            <!-- Title -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center" style="padding-bottom: 24px;">
                                        <h2 style="margin: 0 0 8px; color: #111827; font-size: 20px; font-weight: 600;">
                                            Pesanan Berhasil Dibuat</h2>
                                        <p style="margin: 0; color: #6b7280; font-size: 14px;">Segera selesaikan
                                            pembayaran Anda</p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Order Number -->
                            <table width="100%" cellpadding="0" cellspacing="0"
                                style="background-color: #fef3c7; border-radius: 12px; margin-bottom: 24px;">
                                <tr>
                                    <td style="padding: 16px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td>
                                                    <span style="color: #92400e; font-size: 12px; font-weight: 500;">NO.
                                                        PESANAN</span>
                                                </td>
                                                <td align="right">
                                                    <span
                                                        style="color: #92400e; font-size: 14px; font-weight: 700;">{{ $order->order_number }}</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Order Items -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                                <tr>
                                    <td style="padding-bottom: 12px;">
                                        <span style="color: #374151; font-size: 14px; font-weight: 600;">Detail
                                            Pesanan</span>
                                    </td>
                                </tr>
                                @foreach($order->items as $item)
                                    <tr>
                                        <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                            <table width="100%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td style="vertical-align: top;">
                                                        <span
                                                            style="color: #111827; font-size: 14px;">{{ $item->product->name ?? 'Produk' }}</span><br>
                                                        <span style="color: #9ca3af; font-size: 12px;">{{ $item->quantity }}
                                                            item</span>
                                                    </td>
                                                    <td align="right" style="vertical-align: top;">
                                                        <span
                                                            style="color: #111827; font-size: 14px; font-weight: 600;">Rp{{ number_format($item->price * $item->quantity, 0, ',', '.') }}</span>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                @endforeach
                            </table>

                            <!-- Total -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                                <tr>
                                    <td style="padding: 16px 0; border-top: 2px solid #111827;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td>
                                                    <span
                                                        style="color: #111827; font-size: 14px; font-weight: 600;">Total
                                                        Pembayaran</span>
                                                </td>
                                                <td align="right">
                                                    <span
                                                        style="color: #f59e0b; font-size: 18px; font-weight: 700;">Rp{{ number_format($order->total_price, 0, ',', '.') }}</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="{{ route('checkout.payment', $order->id) }}"
                                            style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 14px; font-weight: 600;">Bayar
                                            Sekarang</a>
                                    </td>
                                </tr>
                            </table>

                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td
                            style="background-color: #f9fafb; padding: 20px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
                            <p style="margin: 0; color: #9ca3af; font-size: 12px;">© {{ date('Y') }} Nusantara Bread
                                Atelier</p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>

</html>