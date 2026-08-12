'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Bot,
    Send,
    Sparkles,
    UserCheck,
    Plus,
    HelpCircle,
    Cpu,
    Tv
} from 'lucide-react';

interface Product {
    id: string;
    name: string;
    slug: string;
    price: number;
    image: string;
}

interface Message {
    id: string;
    sender: 'ai' | 'user';
    text: string;
    products?: Product[];
    timestamp: Date;
}

interface AIShoppingAssistantProps {
    onNavigate: (page: string) => void;
}

export default function AIShoppingAssistant({ onNavigate }: AIShoppingAssistantProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome-msg',
            sender: 'ai',
            text: 'Hi there! I am your VisCart AI Shopping Assistant. Tell me what you are looking for (e.g. "budget headphones", "Apple smartphones", or "developer laptop") and I will generate matching items!',
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Products to filter from
    const catalog: Product[] = [
        { id: 'prod-iphone15', name: 'iPhone 15 Pro Max (Titanium)', slug: 'iphone-15-pro-max-titanium', price: 139900.00, image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=300&auto=format&fit=crop&q=80' },
        { id: 'prod-macbookpro', name: 'MacBook Pro M3 Max 16"', slug: 'macbook-pro-m3-max-16', price: 349900.00, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300&auto=format&fit=crop&q=80' },
        { id: 'prod-sonych720n', name: 'Sony WH-CH720N Noise Cancel Headphones', slug: 'sony-wh-ch720n-noise-cancel-headphones', price: 9990.00, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80' },
        { id: 'prod-rogally', name: 'ASUS ROG Ally (AMD Z1 Extreme)', slug: 'asus-rog-ally-amd-z1-extreme', price: 59990.00, image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=300&auto=format&fit=crop&q=80' }
    ];

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (textToSend: string) => {
        if (!textToSend.trim()) return;

        // Add user message
        const userMsg: Message = {
            id: `user-${Date.now()}`,
            sender: 'user',
            text: textToSend,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        // Simulate AI thinking and filtering items
        setTimeout(() => {
            let filtered: Product[] = [];
            let responseText = '';
            const prompt = textToSend.toLowerCase();

            if (prompt.includes('phone') || prompt.includes('smartphone') || prompt.includes('apple') || prompt.includes('iphone')) {
                filtered = [catalog[0]];
                responseText = 'I found the premium Apple flagship smartphone. The iPhone 15 Pro Max features titanium structural designs, A17 Pro high-performance chipsets, and standard 3D camera controls:';
            } else if (prompt.includes('laptop') || prompt.includes('macbook') || prompt.includes('program') || prompt.includes('developer')) {
                filtered = [catalog[1]];
                responseText = 'For advanced software development, simulations, and heavy compiles, I highly recommend the MacBook Pro M3 Max. Features a beautiful 16-inch Retina Liquid XDR screen:';
            } else if (prompt.includes('headphone') || prompt.includes('audio') || prompt.includes('sony') || prompt.includes('noise')) {
                filtered = [catalog[2]];
                responseText = 'Based on quiet noise-cancellation reviews, the Sony WH-CH720N offers the best value-to-cost ratio, lightweight headframe, and 35-hour battery playback:';
            } else if (prompt.includes('game') || prompt.includes('gaming') || prompt.includes('ally') || prompt.includes('console')) {
                filtered = [catalog[3]];
                responseText = 'Play triple-A PC games anywhere with the custom ASUS ROG Ally handheld console powered by AMD Z1 Extreme system mechanics:';
            } else {
                // Return full recommendations
                filtered = catalog;
                responseText = 'Excellent question! Here are our top featured items currently trending in the VisCart tech catalog:';
            }

            const aiMsg: Message = {
                id: `ai-${Date.now()}`,
                sender: 'ai',
                text: responseText,
                products: filtered,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMsg]);
            setLoading(false);
        }, 1200);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSend(input);
        }
    };

    return (
        <div className="flex-1 w-full bg-zinc-950 text-zinc-100 pb-16 flex flex-col items-center">
            <div className="w-full max-w-4xl px-4 pt-8 flex-1 flex flex-col h-[calc(100vh-10rem)]">

                {/* Banner Title */}
                <div className="flex items-center space-x-3 mb-6 bg-gradient-to-r from-violet-950/20 to-pink-950/20 p-4 border border-violet-500/10 rounded-2xl">
                    <div className="p-2.5 bg-violet-500/10 text-violet-400 rounded-xl">
                        <Bot className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black uppercase tracking-wider text-white">AI Shopping Assistant</h2>
                        <p className="text-xxs text-zinc-500 font-semibold tracking-wide">NLP semantic parser & product filter mapping system</p>
                    </div>
                </div>

                {/* Messaging Box Area */}
                <div className="flex-1 glass-panel rounded-3xl border border-white/10 p-6 overflow-y-auto mb-6 flex flex-col space-y-4 max-h-[450px]">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'self-end' : 'self-start'
                                }`}
                        >
                            {/* Message bubble */}
                            <div
                                className={`p-4 rounded-2xl text-xs sm:text-sm font-light leading-relaxed select-text ${msg.sender === 'user'
                                    ? 'bg-zinc-800 text-zinc-100 rounded-br-none'
                                    : 'bg-violet-500/10 border border-violet-500/15 text-zinc-300 rounded-bl-none'
                                    }`}
                            >
                                {msg.text}

                                {/* Clickable Product recommendations inside chat */}
                                {msg.products && msg.products.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                        {msg.products.map((prod) => (
                                            <div
                                                key={prod.id}
                                                onClick={() => onNavigate(`product/${prod.slug}`)}
                                                className="bg-zinc-950/80 hover:bg-zinc-900 border border-white/5 p-3 rounded-xl flex items-center space-x-3 cursor-pointer transition"
                                            >
                                                <img src={prod.image} alt={prod.name} className="w-12 h-12 object-cover rounded-lg bg-zinc-900" />
                                                <div className="min-w-0 flex-1">
                                                    <h4 className="text-[10px] font-bold text-zinc-200 truncate">{prod.name}</h4>
                                                    <p className="text-[10px] text-pink-400 font-semibold mt-1">&#8377;{prod.price.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Timestamp */}
                            <span className={`text-[9px] text-zinc-600 mt-1 select-none font-semibold ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    ))}

                    {/* Loader bubble */}
                    {loading && (
                        <div className="self-start max-w-[80%] flex flex-col">
                            <div className="bg-violet-500/10 border border-violet-500/15 p-4.5 rounded-2xl rounded-bl-none flex items-center space-x-2">
                                <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                <span className="w-2 h-2 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    )}

                    <div ref={scrollRef} />
                </div>

                {/* Suggestion Chips */}
                <div className="flex gap-2.5 overflow-x-auto pb-4 max-w-full">
                    {[
                        { tag: ' budget headphones ', hint: 'budget headphones' },
                        { tag: ' Apple smartphones ', hint: 'iPhones' },
                        { tag: ' best coding laptop ', hint: 'MacBook Pro' },
                        { tag: ' gaming handhelds ', hint: 'ASUS ROG' }
                    ].map((item) => (
                        <button
                            key={item.tag}
                            onClick={() => handleSend(`Find me ${item.hint}`)}
                            className="px-3.5 py-1.5 border border-white/5 hover:border-violet-500/50 hover:bg-zinc-950 font-bold bg-zinc-900 rounded-full text-xxs text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer"
                        >
                            <span>{item.tag}</span>
                        </button>
                    ))}
                </div>

                {/* Input box */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Type shopping request here (e.g. 'headphones with active noise cancellation')..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        disabled={loading}
                        className="w-full glass-input rounded-2xl py-4 pl-5 pr-14 text-sm"
                    />
                    <button
                        onClick={() => handleSend(input)}
                        disabled={loading || !input.trim()}
                        className="absolute right-3.5 top-3.5 p-1 text-zinc-400 hover:text-violet-400 disabled:text-zinc-650 transition cursor-pointer"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>

            </div>
        </div>
    );
}
