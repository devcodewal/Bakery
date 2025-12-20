<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class VerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public $code;
    public $type;

    /**
     * Create a new message instance.
     * 
     * @param string $code
     * @param string $type Options: 'register', 'change_password', 'change_email', 'change_contact'
     */
    public function __construct($code, $type = 'register')
    {
        $this->code = $code;
        $this->type = $type;
    }

    /**
     * Get the subject and content based on type.
     */
    private function getMetadata()
    {
        switch ($this->type) {
            case 'change_password':
                return [
                    'subject' => 'Kode OTP Ganti Password - Nusantara Bread Atelier',
                    'title' => 'Ganti Password',
                    'message' => 'Anda sedang melakukan permintaan penggantian password. Gunakan kode di bawah ini untuk melanjutkan. <strong>Jangan berikan kode ini kepada siapapun.</strong>',
                ];
            case 'change_email':
                return [
                    'subject' => 'Verifikasi Perubahan Email',
                    'title' => 'Verifikasi Email Baru',
                    'message' => 'Anda sedang melakukan perubahan alamat email. Gunakan kode berikut untuk memverifikasi email baru Anda.',
                ];
            case 'change_contact':
                return [
                    'subject' => 'Verifikasi Perubahan Kontak',
                    'title' => 'Verifikasi Kontak',
                    'message' => 'Gunakan kode berikut untuk memverifikasi perubahan informasi kontak Anda.',
                ];
            case 'register':
            default:
                return [
                    'subject' => 'Selamat Datang! Verifikasi Akun Anda',
                    'title' => 'Verifikasi Pendaftaran',
                    'message' => 'Terima kasih telah mendaftar di Nusantara Bread Atelier. Gunakan kode berikut untuk mengaktifkan akun Anda.',
                ];
        }
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            from: new \Illuminate\Mail\Mailables\Address('support@nusabake.twelv.site', 'Nusantara Bread Atelier'),
            subject: $this->getMetadata()['subject'],
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        $metadata = $this->getMetadata();

        return new Content(
            htmlString: '
                <div style="background-color: #f9f5f0; padding: 40px 0; font-family: Georgia, serif; color: #2c241b;">
                    <div style="max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 16px; border: 1px solid #fcd34d; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                        
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h2 style="margin: 0; font-size: 24px; color: #2c241b; font-weight: bold;">Nusantara Bread Atelier</h2>
                        </div>

                        <div style="text-align: center;">
                            <h3 style="margin-top: 0; font-size: 20px; color: #4b5563; font-family: sans-serif; font-weight: normal;">' . $metadata['title'] . '</h3>
                            <p style="margin: 15px 0 25px; line-height: 1.6; font-family: sans-serif; font-size: 14px; color: #555;">' . $metadata['message'] . '</p>
                            
                            <div style="margin: 30px 0;">
                                <span style="font-size: 28px; letter-spacing: 8px; font-weight: bold; background: #2c241b; color: #fff; padding: 15px 30px; border-radius: 12px; display: inline-block; font-family: monospace;">' . $this->code . '</span>
                            </div>

                            <p style="font-size: 12px; color: #78350f; font-family: sans-serif;">Kode ini berlaku selama 15 menit.</p>
                        </div>

                        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center; font-size: 11px; color: #9ca3af; font-family: sans-serif;">
                            <p style="margin: 0;">&copy; ' . date('Y') . ' Nusantara Bread Atelier. All rights reserved.</p>
                            <p style="margin: 5px 0 0;">Jika Anda tidak merasa melakukan permintaan ini, abaikan email ini.</p>
                        </div>
                    </div>
                </div>
            ',
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
