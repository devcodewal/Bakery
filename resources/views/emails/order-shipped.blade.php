<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pesanan Dikirim</title>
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
                        <td style="background-color: #3b82f6; padding: 24px; text-align: center;">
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
                                            Pesanan Sedang Dikirim!</h2>
                                        <p style="margin: 0; color: #6b7280; font-size: 14px;">Paket Anda dalam
                                            perjalanan</p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Order & Tracking Info -->
                            <table width="100%" cellpadding="0" cellspacing="0"
                                style="background-color: #dbeafe; border-radius: 12px; margin-bottom: 24px;">
                                <tr>
                                    <td style="padding: 16px;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td style="padding-bottom: 12px; border-bottom: 1px solid #bfdbfe;">
                                                    <table width="100%" cellpadding="0" cellspacing="0">
                                                        <tr>
                                                            <td>
                                                                <span
                                                                    style="color: #1e40af; font-size: 12px; font-weight: 500;">NO.
                                                                    PESANAN</span>
                                                            </td>
                                                            <td align="right">
                                                                <span
                                                                    style="color: #1e40af; font-size: 14px; font-weight: 700;">{{ $order->order_number }}</span>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding-top: 12px;">
                                                    <table width="100%" cellpadding="0" cellspacing="0">
                                                        <tr>
                                                            <td>
                                                                <span
                                                                    style="color: #1e40af; font-size: 12px; font-weight: 500;">NO.
                                                                    RESI</span>
                                                            </td>
                                                            <td align="right">
                                                                <span
                                                                    style="color: #1e40af; font-size: 14px; font-weight: 700;">{{ $order->tracking_number ?? '-' }}</span>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Courier Info -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 24px;">
                                <tr>
                                    <td style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
                                        <table width="100%" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td>
                                                    <span style="color: #6b7280; font-size: 14px;">Kurir</span>
                                                </td>
                                                <td align="right">
                                                    <span
                                                        style="color: #111827; font-size: 14px; font-weight: 600;">{{ strtoupper($order->courier ?? 'JNE') }}</span>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <!-- Shipping Address -->
                            <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 32px;">
                                <tr>
                                    <td style="padding-bottom: 8px;">
                                        <span style="color: #374151; font-size: 14px; font-weight: 600;">Alamat
                                            Pengiriman</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td>
                                        <p
                                            style="margin: 0; color: #6b7280; font-size: 13px; background-color: #f9fafb; padding: 12px; border-radius: 8px;">
                                            {{ $order->shipping_address }}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- CTA Button -->
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td align="center">
                                        <a href="{{ route('tracking.index') }}"
                                            style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 14px; font-weight: 600;">Lacak
                                            Pesanan</a>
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