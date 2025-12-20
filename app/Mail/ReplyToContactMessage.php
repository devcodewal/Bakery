<?php

namespace App\Mail;

use App\Models\ContactMessage;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;


class ReplyToContactMessage extends Mailable
{
    use Queueable, SerializesModels;

    public $contactMessage;
    public $replyContent;

    /**
     * Create a new message instance.
     */
    public function __construct(ContactMessage $contactMessage, string $replyContent)
    {
        $this->contactMessage = $contactMessage;
        $this->replyContent = $replyContent;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Balasan: Pesan Anda di BakeryShop',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: 'emails.contact.reply',
            with: [
                'name' => $this->contactMessage->first_name,
                'replyContent' => $this->replyContent,
                'siteSetting' => \App\Models\SiteSetting::current(),
            ],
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
