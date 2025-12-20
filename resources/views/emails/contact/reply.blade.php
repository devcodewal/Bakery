<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Balasan dari {{ $siteSetting->site_name ?? 'BakeryShop' }}</title>
    <style>
        /* Reset styles */
        body,
        html {
            margin: 0;
            padding: 0;
            width: 100%;
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f4f4f7;
        }

        table {
            border-collapse: collapse;
        }

        /* Container */
        .email-wrapper {
            width: 100%;
            background-color: #f4f4f7;
            padding: 40px 0;
        }

        .email-content {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
        }

        /* Header */
        .email-header {
            background-color: #1a1a1a;
            padding: 30px;
            text-align: center;
        }

        .email-header h1 {
            color: #d4af37;
            margin: 0;
            font-size: 24px;
            letter-spacing: 1px;
            font-weight: 600;
            text-transform: uppercase;
        }

        /* Body */
        .email-body {
            padding: 40px;
            color: #555555;
            line-height: 1.6;
        }

        .greeting {
            font-size: 20px;
            color: #333333;
            margin-bottom: 20px;
            font-weight: bold;
        }

        .intro-text {
            margin-bottom: 25px;
        }

        /* Reply Box */
        .reply-box {
            background-color: #fcfcfc;
            border-left: 4px solid #d4af37;
            padding: 20px;
            margin: 25px 0;
            border-radius: 4px;
            color: #333333;
            font-style: normal;
        }

        /* Button */
        .action-button {
            display: inline-block;
            background-color: #d4af37;
            color: #ffffff;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 4px;
            font-weight: bold;
            margin-top: 25px;
            text-transform: uppercase;
            font-size: 14px;
            letter-spacing: 0.5px;
        }

        .action-button:hover {
            background-color: #bfa345;
        }

        /* Footer */
        .email-footer {
            background-color: #f4f4f7;
            padding: 30px;
            text-align: center;
            font-size: 12px;
            color: #999999;
        }

        .email-footer p {
            margin: 5px 0;
        }

        .footer-links a {
            color: #999999;
            text-decoration: underline;
            margin: 0 5px;
        }

        /* Responsive */
        @media only screen and (max-width: 600px) {
            .email-content {
                width: 100%;
                border-radius: 0;
            }

            .email-body {
                padding: 25px;
            }
        }
    </style>
</head>

<body>

    <table class="email-wrapper">
        <tr>
            <td>
                <div class="email-content">
                    <!-- Header -->
                    <div class="email-header">
                        <h1>{{ $siteSetting->site_name ?? 'BakeryShop' }}</h1>
                    </div>

                    <!-- Body -->
                    <div class="email-body">
                        <div class="greeting">Halo, {{ $name }}</div>

                        <p class="intro-text">
                            Terima kasih telah menghubungi kami. Tim kami telah meninjau pesan Anda dan berikut adalah
                            tanggapan kami:
                        </p>

                        <div class="reply-box">
                            {!! nl2br(e($replyContent)) !!}
                        </div>

                        <p>
                            Kami harap jawaban ini membantu. Jika ada hal lain yang ingin ditanyakan, jangan ragu untuk
                            membalas email ini.
                        </p>

                        <div style="text-align: center;">
                            <a href="{{ url('/') }}" class="action-button">Kunjungi Website</a>
                        </div>

                        <p style="margin-top: 30px; font-size: 14px;">
                            Salam hangat,<br>
                            <strong>Tim {{ $siteSetting->site_name ?? 'BakeryShop' }}</strong>
                        </p>
                    </div>
                </div>

                <!-- Footer -->
                <div class="email-footer">
                    <p>&copy; {{ date('Y') }} {{ $siteSetting->site_name ?? config('app.name') }}. Hak Cipta Dilindungi.
                    </p>
                    <p>{{ $siteSetting->contact_address ?? 'Alamat Toko Belum Diatur' }}</p>
                    <div class="footer-links">
                        <a href="{{ url('/') }}">Website</a> |
                        <a href="{{ url('/contact') }}">Hubungi Kami</a>
                    </div>
                    <p style="margin-top: 15px; font-size: 11px; color: #aaaaaa;">
                        Anda menerima email ini karena Anda menghubungi kami melalui formulir kontak di website kami.
                    </p>
                </div>
            </td>
        </tr>
    </table>

</body>

</html>