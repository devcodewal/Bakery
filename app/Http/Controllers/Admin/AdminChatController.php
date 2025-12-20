<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class AdminChatController extends Controller
{
    // List all users who have chats (including general chat)
    public function index()
    {
        // Get users who have any messages
        $users = User::whereHas('messages')
            ->with([
                'messages' => function ($query) {
                    $query->latest()->limit(1);
                }
            ])
            ->get()
            ->sortByDesc(function ($user) {
                return $user->messages->first()->created_at ?? 0;
            })
            ->values()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'last_message' => $user->messages->first(),
                    'unread_count' => $user->messages
                        ->where('sender_type', 'user')
                        ->where('is_read', false)
                        ->count(),
                ];
            });

        return Inertia::render('Admin/Chat/Index', [
            'users' => $users,
        ]);
    }

    // Get chat history for a specific user
    public function show(Request $request, User $user)
    {
        $query = Message::where('user_id', $user->id);

        // If order_id provided, filter by it
        if ($request->has('order_id') && $request->order_id && $request->order_id != 'general') {
            $query->where('order_id', $request->order_id);
        } elseif ($request->order_id === 'general') {
            // General chat - no order
            $query->whereNull('order_id');
        }

        // Mark messages as read
        (clone $query)->where('sender_type', 'user')->update(['is_read' => true]);

        $messages = $query->oldest()->get();

        return response()->json($messages);
    }

    // Get active conversations (topics) for a user
    public function getConversations(User $user)
    {
        // Check if user has general chat
        $hasGeneralChat = Message::where('user_id', $user->id)
            ->whereNull('order_id')
            ->exists();

        // Get orders that have messages
        $orderIds = Message::where('user_id', $user->id)
            ->whereNotNull('order_id')
            ->distinct()
            ->pluck('order_id');

        $orders = \App\Models\Order::whereIn('id', $orderIds)
            ->select('id', 'total_price', 'status')
            ->with(['items.product:id,name,image'])
            ->get();

        return response()->json([
            'general' => $hasGeneralChat, // Enable if user has general chat
            'orders' => $orders
        ]);
    }

    // Reply to a user
    public function store(Request $request, User $user)
    {
        $request->validate([
            'message' => 'required|string|max:1000',
            'order_id' => 'nullable', // Can be null for general chat
        ]);

        $orderId = $request->order_id === 'general' ? null : $request->order_id;

        $message = Message::create([
            'user_id' => $user->id,
            'sender_type' => 'admin',
            'message' => $request->message,
            'order_id' => $orderId,
            'is_read' => false,
        ]);

        return response()->json($message);
    }
}
