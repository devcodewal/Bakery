<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public $code;

    /**
     * Create a new message instance.
     */
    public function __construct($code)
    {
        $this->code = $code;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            from: new \Illuminate\Mail\Mailables\Address('support@nusabake.twelv.site', 'Nusantara Bread Atelier'),
            subject: 'Kode Reset Kata Sandi - Nusantara Bread Atelier',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            htmlString: '
                <div style="background-color: #f9f5f0; padding: 40px 0; font-family: Georgia, serif; color: #2c241b;">
                    <div style="max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 16px; border: 1px solid #fcd34d; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                        
                        <div style="text-align: center; margin-bottom: 30px;">
                            <h2 style="margin: 0; font-size: 24px; color: #2c241b; font-weight: bold;">Nusantara Bread Atelier</h2>
                        </div>

                        <div style="text-align: center;">
                            <h3 style="margin-top: 0; font-size: 20px; color: #4b5563; font-family: sans-serif; font-weight: normal;">Reset Kata Sandi</h3>
                            <p style="margin: 15px 0 25px; line-height: 1.6; font-family: sans-serif; font-size: 14px; color: #555;">Anda melakukan permintaan reset kata sandi. Gunakan kode di bawah ini untuk melanjutkan:</p>
                            
                            <div style="margin: 30px 0;">
                                <span style="font-size: 28px; letter-spacing: 8px; font-weight: bold; background: #2c241b; color: #fff; padding: 15px 30px; border-radius: 12px; display: inline-block; font-family: monospace;">' . $this->code . '</span>
                            </div>

                            <p style="font-size: 12px; color: #78350f; font-family: sans-serif;">Kode ini berlaku selama 5 menit.</p>
                        </div>

                        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center; font-size: 11px; color: #9ca3af; font-family: sans-serif;">
                            <p style="margin: 0;">&copy; ' . date('Y') . ' Nusantara Bread Atelier. All rights reserved.</p>
                            <p style="margin: 5px 0 0;">Jika Anda tidak meminta reset kata sandi, abaikan email ini.</p>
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
