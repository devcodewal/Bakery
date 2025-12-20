import React, { useState, useEffect, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import axios from 'axios';

export default function ChatWidget() {
    const { auth } = usePage().props;
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const pollingInterval = useRef(null);

    // Only show Floating Button if on Home Page AND user is logged in
    const isHomePage = window.location.pathname === '/';
    const canShowChat = isHomePage && auth?.user;

    // Event Listener for opening chat from other components
    useEffect(() => {
        const handleOpenChat = () => setIsOpen(true);
        window.addEventListener('open-chat', handleOpenChat);
        return () => window.removeEventListener('open-chat', handleOpenChat);
    }, []);

    // Scroll to bottom helper
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Fetch messages
    const fetchMessages = async () => {
        try {
            const response = await axios.get(route('chat.index'));
            setMessages(response.data);
        } catch (error) {
            console.error('Failed to fetch messages', error);
        }
    };

    // Auto-scroll when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    // Polling Logic
    useEffect(() => {
        if (isOpen) {
            fetchMessages(); // Fetch immediately
            pollingInterval.current = setInterval(fetchMessages, 3000); // Fetch every 3s
        } else {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        }

        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        };
    }, [isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const tempMsg = {
            id: Date.now(), // Temp ID
            message: newMessage,
            sender_type: 'user',
            created_at: new Date().toISOString(),
            is_sending: true
        };

        // Optimistic update
        setMessages(prev => [...prev, tempMsg]);
        setNewMessage('');

        try {
            await axios.post(route('chat.store'), { message: tempMsg.message });
            fetchMessages(); // Refresh to get real ID and server time
        } catch (error) {
            console.error('Failed to send message', error);
            // Optionally remove the optimistic message or show error
        }
    };

    return (
        <div className="fixed bottom-24 md:bottom-6 right-4 z-[9999] font-sans flex flex-col items-end gap-4 pointer-events-none">
            {/* Chat Window */}
            <div className={`
                transition-all duration-300 origin-bottom-right transform 
                ${isOpen ? 'scale-100 opacity-100 translate-y-0 pointer-events-auto' : 'scale-95 opacity-0 translate-y-10 pointer-events-none'}
                w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col
                max-h-[60vh] md:max-h-[80vh]
            `}>
                {/* Header */}
                <div className="bg-black p-4 flex justify-between items-center text-white flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">Admin Nusantara</h3>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                <span className="text-[10px] opacity-80">Online</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-full">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3 min-h-[250px]">
                    {/* Welcome Message */}
                    <div className="flex justify-start">
                        <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-2.5 max-w-[85%] shadow-sm">
                            <p className="text-sm text-gray-800">Halo! Ada yang bisa kami bantu? 😊</p>
                            <span className="text-[10px] text-gray-400 mt-1 block">Admin</span>
                        </div>
                    </div>

                    {messages.map((msg, idx) => {
                        const isUser = msg.sender_type === 'user';
                        return (
                            <div key={msg.id || idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                                <div className={`
                                        px-4 py-2.5 max-w-[85%] shadow-sm text-sm break-words
                                        ${isUser
                                        ? 'bg-black text-white rounded-2xl rounded-tr-none'
                                        : 'bg-white border border-gray-200 text-gray-800 rounded-2xl rounded-tl-none'}
                                    `}>
                                    <p>{msg.message}</p>
                                    <span className={`text-[10px] mt-1 block text-right ${isUser ? 'text-white/60' : 'text-gray-400'}`}>
                                        {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2 flex-shrink-0">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Tulis pesan..."
                        className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="bg-black text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md flex-shrink-0"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                        </svg>
                    </button>
                </form>
            </div>

            {/* Floating Toggle Button - Only on Home Page for logged-in users */}
            {canShowChat && (
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="bg-black hover:bg-gray-800 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 group relative pointer-events-auto"
                >
                    {/* Notification Badge (Mockup) */}
                    <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-white"></span>
                    {isOpen ? (
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    ) : (
                        <svg className="w-6 h-6 group-hover:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                    )}
                </button>
            )}
        </div>
    );
}
