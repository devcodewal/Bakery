import React, { useState, useEffect, useRef } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import axios from 'axios';

export default function Index({ users: initialUsers }) {
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState(initialUsers);

    // Refresh user list logic could be added here to auto-update sidebar order

    const messagesEndRef = useRef(null);
    const pollingInterval = useRef(null);

    // Filter users
    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Scroll Helper
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const [activeTopic, setActiveTopic] = useState(null); // Default to null, wait for orders
    const [conversations, setConversations] = useState({ general: false, orders: [] });

    // Fetch Messages for Selected User & Topic
    const fetchMessages = async () => {
        if (!selectedUser || !activeTopic) return;
        try {
            const params = { order_id: activeTopic };
            const response = await axios.get(route('admin.chat.show', selectedUser.id), { params });
            setMessages(response.data);

            // Mark as read locally in sidebar (optional visual update)
            setUsers(prev => prev.map(u => u.id === selectedUser.id ? { ...u, unread_count: 0 } : u));
        } catch (error) {
            console.error('Failed to fetch messages', error);
        }
    };

    // Fetch conversation topics when user selected
    const fetchTopics = async (userId) => {
        try {
            const res = await axios.get(route('admin.chat.conversations', userId));
            setConversations(res.data);

            // Default to general chat if available, otherwise first order
            if (res.data.general) {
                setActiveTopic('general');
            } else if (res.data.orders.length > 0) {
                setActiveTopic(res.data.orders[0].id);
            } else {
                setActiveTopic(null);
            }
        } catch (err) {
            console.error(err);
        }
    };

    // Auto-scroll on new messages
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Polling Logic when user selected
    useEffect(() => {
        if (selectedUser && activeTopic) {
            fetchMessages();
            pollingInterval.current = setInterval(fetchMessages, 3000);
        } else {
            setMessages([]);
        }

        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        };
    }, [selectedUser, activeTopic]); // Re-fetch when topic changes

    // Select User Handler
    const handleSelectUser = (user) => {
        setSelectedUser(user);
        fetchTopics(user.id);
    };

    // Send Reply
    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser || !activeTopic) return;

        const tempMsg = {
            id: Date.now(),
            message: newMessage,
            sender_type: 'admin',
            created_at: new Date().toISOString(),
        };

        setMessages(prev => [...prev, tempMsg]);
        setNewMessage('');

        try {
            await axios.post(route('admin.chat.store', selectedUser.id), {
                message: tempMsg.message,
                order_id: activeTopic
            });
            fetchMessages();
        } catch (error) {
            console.error('Failed to send reply', error);
        }
    };

    return (
        <AdminLayout title="Live Chat Customer">
            <Head title="Admin Chat" />

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 h-[calc(100vh-180px)] overflow-hidden flex">

                {/* Left Sidebar: User List */}
                <div className="w-1/3 border-r border-gray-200 flex flex-col bg-gray-50">
                    <div className="p-4 border-b border-gray-200 bg-white">
                        <input
                            type="text"
                            placeholder="Cari customer..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full px-4 py-2 bg-gray-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-black placeholder-gray-400"
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map(user => (
                                <button
                                    key={user.id}
                                    onClick={() => handleSelectUser(user)}
                                    className={`w-full p-4 flex items-start gap-3 border-b border-gray-100 transition-colors text-left group ${selectedUser?.id === user.id ? 'bg-amber-50' : 'hover:bg-gray-100'
                                        }`}
                                >
                                    {/* Avatar */}
                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold flex-shrink-0">
                                        {user.name.charAt(0)}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className={`font-semibold text-sm truncate ${selectedUser?.id === user.id ? 'text-amber-900' : 'text-gray-900'}`}>{user.name}</h4>
                                            {user.last_message && (
                                                <span className="text-[10px] text-gray-400">
                                                    {new Date(user.last_message.created_at).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 truncate">
                                            {user.last_message ? user.last_message.message : 'Belum ada pesan'}
                                        </p>
                                    </div>

                                    {/* Unread Badge */}
                                    {user.unread_count > 0 && (
                                        <span className="min-w-[1.25rem] h-5 px-1.5 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full">
                                            {user.unread_count}
                                        </span>
                                    )}
                                </button>
                            ))
                        ) : (
                            <div className="p-8 text-center text-gray-400 text-sm">
                                Tidak ada customer ditemukan.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Area: Chat Window */}
                <div className="flex-1 flex flex-col bg-[#efeae2]/30 relative">
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')" }}></div>

                    {selectedUser ? (
                        <>
                            {/* Chat Header & Topic Switcher */}
                            <div className="bg-white border-b border-gray-200 relative z-10 shadow-sm flex flex-col">
                                <div className="px-6 py-3 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 font-bold flex items-center justify-center">
                                        {selectedUser.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800">{selectedUser.name}</h3>
                                        <p className="text-xs text-gray-500">{selectedUser.email}</p>
                                    </div>
                                </div>

                                {/* Topic Tabs */}
                                <div className="flex px-6 gap-4 overflow-x-auto no-scrollbar border-t border-gray-100 bg-gray-50/50">
                                    {/* General Chat Tab */}
                                    {conversations.general && (
                                        <button
                                            onClick={() => setActiveTopic('general')}
                                            className={`py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTopic === 'general' ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                                        >
                                            <span>💬 Chat Umum</span>
                                        </button>
                                    )}
                                    {/* Order Tabs */}
                                    {conversations.orders.length > 0 ? (
                                        conversations.orders.map(order => (
                                            <button
                                                key={order.id}
                                                onClick={() => setActiveTopic(order.id)}
                                                className={`py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${activeTopic === order.id ? 'border-amber-500 text-amber-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                                            >
                                                <span>Order #{order.id}</span>
                                                <span className={`px-1.5 py-0.5 rounded text-[10px] ${order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                                                    {order.status}
                                                </span>
                                            </button>
                                        ))
                                    ) : !conversations.general && (
                                        <div className="py-2 text-xs text-gray-400 italic">
                                            Tidak ada riwayat pesanan.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Filtered Messages Logic handled by fetchMessages */}
                            <div className="flex-1 p-6 overflow-y-auto space-y-4 relative z-10">
                                {messages.map((msg, idx) => {
                                    const isAdmin = msg.sender_type === 'admin';
                                    return (
                                        <div key={msg.id || idx} className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`
                                                max-w-[70%] px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed
                                                ${isAdmin
                                                    ? 'bg-amber-500 text-white rounded-tr-none'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}
                                            `}>
                                                <p>{msg.message}</p>
                                                <span className={`text-[10px] mt-1 block text-right opacity-70`}>
                                                    {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Chat Input */}
                            <div className="p-4 bg-gray-50 border-t border-gray-200 relative z-10">
                                <form onSubmit={handleSend} className="flex gap-3">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Tulis balasan..."
                                        className="flex-1 border-gray-300 rounded-full focus:ring-amber-500 focus:border-amber-500 px-5 py-3 shadow-sm"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!newMessage.trim()}
                                        className="bg-amber-500 text-white rounded-full w-12 h-12 flex items-center justify-center hover:bg-amber-600 shadow-md transition-all active:scale-95 disabled:opacity-50"
                                    >
                                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                        </svg>
                                    </button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center z-10 text-gray-400">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                            </div>
                            <p className="text-lg font-medium">Pilih customer untuk melihat pesan</p>
                        </div>
                    )}
                </div>

            </div>
        </AdminLayout>
    );
}
