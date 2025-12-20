<!DOCTYPE html>
<html>
<head>
    <title>Balasan Pesan Anda</title>
</head>
<body style="font-family: sans-serif; line-height: 1.6; color: #333;">
    <p>Halo {{ $originalMessage->name }},</p>

    <p>Terima kasih telah menghubungi kami. Berikut adalah balasan untuk pesan Anda:</p>

    <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #d97706; margin: 20px 0;">
        {!! nl2br(e($replyContent)) !!}
    </div>

    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">

    <p style="color: #666; font-size: 0.9em;">
        <strong>Pesan Asli Anda:</strong><br>
        Subjek: {{ $originalMessage->subject ?? 'Tanpa Subjek' }}<br>
        Tanggal: {{ $originalMessage->created_at->setTimezone('Asia/Jakarta')->format('d M Y H:i') }} WIB<br>
        <br>
        {{ $originalMessage->message }}
    </p>

    <p>Salam hangat,<br>
    {{ \App\Models\SiteSetting::first()->site_name ?? config('app.name') }}</p>
</body>
</html>