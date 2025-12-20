<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Services\TelegramService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChatController extends Controller
{
    // Fetch chat history for the current user
    public function index(Request $request)
    {
        $query = Message::where('user_id', Auth::id());

        // If order_id provided, filter by it; otherwise get general chat (order_id = null)
        if ($request->has('order_id') && $request->order_id) {
            $query->where('order_id', $request->order_id);
        } else {
            $query->whereNull('order_id');
        }

        $messages = $query->latest()
            ->take(50)
            ->get()
            ->sortBy('created_at')
            ->values();

        return response()->json($messages);
    }

    // Store a new message from the user
    public function store(Request $request, TelegramService $telegram)
    {
        $request->validate([
            'message' => 'required|string|max:1000',
            'order_id' => 'nullable|exists:orders,id',
        ]);

        $message = Message::create([
            'user_id' => Auth::id(),
            'sender_type' => 'user',
            'message' => $request->message,
            'order_id' => $request->order_id, // null for general chat
            'is_read' => false,
        ]);

        // Send Telegram notification to admin
        try {
            $telegram->sendChatNotification(
                Auth::user(),
                $request->message,
                $request->order_id
            );
        } catch (\Exception $e) {
            // Log error but don't fail the request
            \Illuminate\Support\Facades\Log::warning('Telegram chat notification failed: ' . $e->getMessage());
        }

        return response()->json($message);
    }
}
