<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TelegramService
{
    // Bot untuk notifikasi pesanan
    protected $orderBotToken;
    protected $orderChatId;

    // Bot untuk notifikasi chat customer
    protected $chatBotToken;
    protected $chatBotChatId;

    public function __construct()
    {
        // Order Bot (default)
        $this->orderBotToken = config('services.telegram.bot_token');
        $this->orderChatId = config('services.telegram.chat_id');

        // Chat Bot (terpisah, fallback ke order bot jika tidak diset)
        $this->chatBotToken = config('services.telegram.chat_bot_token') ?: $this->orderBotToken;
        $this->chatBotChatId = config('services.telegram.chat_bot_chat_id') ?: $this->orderChatId;
    }

    /**
     * Send a message via Telegram (to order bot by default)
     */
    public function sendMessage(string $message, string $bot = 'order'): bool
    {
        if ($bot === 'chat') {
            $botToken = $this->chatBotToken;
            $chatId = $this->chatBotChatId;
        } else {
            $botToken = $this->orderBotToken;
            $chatId = $this->orderChatId;
        }

        if (!$botToken || !$chatId) {
            Log::warning('Telegram not configured. Bot token or chat ID missing.');
            return false;
        }

        try {
            $response = Http::post("https://api.telegram.org/bot{$botToken}/sendMessage", [
                'chat_id' => $chatId,
                'text' => $message,
                'parse_mode' => 'HTML',
            ]);

            if ($response->successful()) {
                return true;
            }

            Log::error('Telegram API error: ' . $response->body());
            return false;
        } catch (\Exception $e) {
            Log::error('Telegram send failed: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Send order notification (to ORDER bot)
     */
    public function sendOrderNotification($order): bool
    {
        $message = "🛒 <b>Pesanan Baru!</b>\n\n";
        $message .= "📋 #{$order->order_number}\n";
        $message .= "📅 " . now()->format('d M Y, H:i') . "\n\n";
        $message .= "🔗 Lihat detail di Admin Panel";

        return $this->sendMessage($message, 'order');
    }

    /**
     * Send chat notification (to CHAT bot)
     */
    public function sendChatNotification($user, $chatMessage, $orderId = null): bool
    {
        if ($orderId) {
            $message = "💬 <b>Pesan Baru - Pesanan #{$orderId}</b>\n\n";
        } else {
            $message = "💬 <b>Pesan Baru - Chat Umum</b>\n\n";
        }

        $message .= "👤 <b>" . $user->name . "</b>\n";
        $message .= "📧 " . $user->email . "\n\n";
        $message .= "💭 " . $chatMessage . "\n\n";
        $message .= "📅 " . now()->format('d M Y, H:i') . "\n";
        $message .= "🔗 Balas di Admin Panel";

        return $this->sendMessage($message, 'chat');
    }
}
