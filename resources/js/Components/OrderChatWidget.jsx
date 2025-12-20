import React, { useState, useEffect, useRef } from 'react';
import { usePage, Link } from '@inertiajs/react';
import axios from 'axios';

export default function OrderChatWidget() {
    const { auth } = usePage().props;
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [orderContext, setOrderContext] = useState(null);
    const messagesEndRef = useRef(null);
    const pollingInterval = useRef(null);

    useEffect(() => {
        const handleOpenOrderChat = (event) => {
            const orderData = event.detail;
            if (orderData) {
                setOrderContext(orderData);
                setIsOpen(true);
            }
        };

        window.addEventListener('open-order-chat', handleOpenOrderChat);
        return () => window.removeEventListener('open-order-chat', handleOpenOrderChat);
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchMessages = async () => {
        if (!auth.user || !orderContext) return;
        try {
            const response = await axios.get(route('chat.index', { order_id: orderContext.id }));
            setMessages(response.data);
        } catch (error) {
            console.error('Failed to fetch messages', error);
        }
    };

    useEffect(() => {
        if (isOpen) scrollToBottom();
    }, [messages, isOpen]);

    useEffect(() => {
        if (isOpen && orderContext) {
            fetchMessages();
            pollingInterval.current = setInterval(fetchMessages, 3000);
        } else {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        }

        return () => {
            if (pollingInterval.current) clearInterval(pollingInterval.current);
        };
    }, [isOpen, orderContext]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !auth.user || !orderContext) return;

        const tempMsg = {
            id: Date.now(),
            message: newMessage,
            sender_type: 'user',
            created_at: new Date().toISOString(),
            is_sending: true,
            order_id: orderContext.id
        };

        setMessages(prev => [...prev, tempMsg]);
        setNewMessage('');

        try {
            await axios.post(route('chat.store'), {
                message: tempMsg.message,
                order_id: orderContext.id
            });
            fetchMessages();
        } catch (error) {
            console.error('Failed to send message', error);
        }
    };

    if (!auth.user) return null;

    return (
        <>
            {/* Backdrop - ONLY when open */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-[9998] bg-black/20 sm:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Chat Container - positioned at bottom-right, never covers full screen when closed */}
            <div className={`
                fixed z-[10000] transition-all duration-300
                bottom-0 right-0 sm:bottom-0 sm:right-6
                ${isOpen ? 'w-full h-full sm:w-auto sm:h-auto' : 'w-auto h-auto'}
                flex items-end justify-center sm:flex-col sm:items-end sm:justify-end
                pointer-events-none
            `}>

                {/* Chat Window - Full Screen on Mobile */}
                <div className={`
                w-full sm:w-[320px] bg-white sm:rounded-xl shadow-2xl flex flex-col overflow-hidden
                h-full sm:h-[450px] transform transition-all duration-300 ease-out sm:border sm:border-gray-200
                ${isOpen
                        ? 'translate-y-0 opacity-100 scale-100 sm:mb-6 pointer-events-auto'
                        : 'translate-y-full translate-x-0 sm:translate-y-10 sm:scale-95 opacity-0 pointer-events-none'}
            `}>
                    {/* Header - WhatsApp Style */}
                    <div className="bg-gray-900 px-4 py-3 flex items-center gap-3 flex-shrink-0">
                        {/* Back Button (Mobile) */}
                        <button onClick={() => setIsOpen(false)} className="p-1 text-white hover:bg-white/10 rounded-full transition-colors sm:hidden">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <div className="flex-1">
                            <h3 className="font-bold text-white text-sm">Diskusi Pesanan</h3>
                            {orderContext && (
                                <p className="text-xs text-gray-400">Order #{orderContext.id}</p>
                            )}
                        </div>
                        {/* Close Button (Desktop) */}
                        <button onClick={() => setIsOpen(false)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors hidden sm:block">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>

                    {/* Product Context Card */}
                    {orderContext && (
                        <div className="bg-gray-50 px-3 py-2 border-b border-gray-100 flex gap-2 flex-shrink-0">
                            <div className="w-10 h-10 bg-white border border-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                <img
                                    src={orderContext.image_url || 'https://placehold.co/100x100?text=Order'}
                                    alt="Product"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <h4 className="font-semibold text-xs text-gray-900 line-clamp-1">{orderContext.product_name || 'Pesanan'}</h4>
                                <div className="flex justify-between items-center mt-0.5">
                                    <span className="text-xs text-amber-600 font-bold">{orderContext.price_display}</span>
                                    <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-bold ${orderContext.status === 'completed'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-amber-100 text-amber-700'
                                        }`}>
                                        {orderContext.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50">
                        {/* System Note */}
                        <div className="flex justify-center my-2">
                            <span className="text-[10px] bg-white text-gray-500 px-2 py-1 rounded-full border border-gray-200">
                                Diskusi pesanan #{orderContext?.id}
                            </span>
                        </div>

                        {messages.map((msg, idx) => {
                            const isUser = msg.sender_type === 'user';
                            return (
                                <div key={msg.id || idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`
                                        px-3 py-2 max-w-[85%] text-sm break-words leading-relaxed
                                        ${isUser
                                            ? 'bg-gray-900 text-white rounded-xl rounded-tr-sm'
                                            : 'bg-white text-gray-800 border border-gray-200 rounded-xl rounded-tl-sm'}
                                    `}>
                                        <p>{msg.message}</p>
                                        <span className={`text-[10px] mt-1 block text-right ${isUser ? 'text-gray-400' : 'text-gray-400'}`}>
                                            {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSend} className="p-2 bg-white border-t border-gray-100 flex gap-2 flex-shrink-0">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Tulis pesan..."
                            className="flex-1 border border-gray-200 rounded-full px-3 py-2 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all bg-gray-50"
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim()}
                            className="bg-amber-500 text-white w-9 h-9 rounded-full flex items-center justify-center hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
