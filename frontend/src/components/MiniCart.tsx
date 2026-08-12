'use client';

import React from 'react';
import { useCartStore } from '../store/cartStore';
import { X, Trash2, ShoppingBag, CreditCard, RotateCcw } from 'lucide-react';

interface MiniCartProps {
    onNavigate: (page: string) => void;
}

export default function MiniCart({ onNavigate }: MiniCartProps) {
    const { items, miniCartOpen, setMiniCartOpen, removeItem, getSubtotal } = useCartStore();

    if (!miniCartOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden select-none">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
                onClick={() => setMiniCartOpen(false)}
            />

            <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
                {/* Slideover panel */}
                <div className="w-screen max-w-md transform bg-[#111111] border-l border-zinc-800 text-zinc-100 shadow-2xl transition-all duration-300 flex flex-col h-full">

                    {/* Header */}
                    <div className="px-5 py-4 border-b border-zinc-850 flex items-center justify-between bg-zinc-950">
                        <div className="flex items-center space-x-2">
                            <ShoppingBag className="w-5 h-5 text-pink-500" />
                            <h2 className="text-sm font-black tracking-wider uppercase text-zinc-100">Your Shopping Bag ({items.length})</h2>
                        </div>
                        <button
                            onClick={() => setMiniCartOpen(false)}
                            className="p-1.5 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 text-zinc-400 hover:text-white transition"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Cart Items List */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin">
                        {items.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                                <div className="p-4 rounded-full bg-zinc-900/60 border border-white/5 text-zinc-550">
                                    <ShoppingBag className="w-10 h-10" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-xs font-bold text-zinc-300">Your basket is current empty</h3>
                                    <p className="text-xxs text-zinc-500 font-light">Add items from the store catalogue to get started.</p>
                                </div>
                            </div>
                        ) : (
                            items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-start gap-4 p-3 bg-zinc-900/40 border border-white/5 rounded-2xl relative group hover:border-zinc-850 transition"
                                >
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-xs font-bold truncate text-zinc-200">{item.name}</h4>
                                        {item.variantName && (
                                            <span className="inline-block text-[10px] text-zinc-550 font-bold bg-zinc-800/60 px-2 py-0.5 rounded mt-1">
                                                {item.variantName}
                                            </span>
                                        )}
                                        <div className="flex items-center justify-between mt-2.5">
                                            <p className="text-xs text-pink-500 font-black">₹{item.price.toLocaleString('en-IN')}</p>
                                            <p className="text-xxs text-zinc-500 font-semibold font-mono">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="absolute top-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-zinc-80 border border-transparent hover:border-zinc-800 text-zinc-500 hover:text-pink-400 transition"
                                        title="Remove order item"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer Checkout Summary */}
                    {items.length > 0 && (
                        <div className="p-5 border-t border-zinc-850 bg-zinc-950 space-y-4">
                            <div className="space-y-1.5">
                                <div className="flex justify-between text-xs text-zinc-450 font-semibold">
                                    <span>Estimated Subtotal</span>
                                    <span className="text-zinc-200 font-bold">₹{getSubtotal().toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-xs text-zinc-450 font-semibold">
                                    <span>GST tax amount (18%)</span>
                                    <span className="text-zinc-200 font-bold">₹{(getSubtotal() * 0.18).toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-xs font-bold text-white border-t border-zinc-850 pt-2.5">
                                    <span>Est. total</span>
                                    <span className="text-pink-500 text-sm font-black">₹{(getSubtotal() * 1.18).toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <button
                                    onClick={() => {
                                        setMiniCartOpen(false);
                                        onNavigate('cart');
                                    }}
                                    className="w-full py-3 px-4 border border-zinc-800 hover:bg-zinc-900 rounded-xl text-center text-xs font-bold text-zinc-300 hover:text-white transition flex items-center justify-center space-x-1.5"
                                >
                                    <ShoppingBag className="w-4 h-4" />
                                    <span>Go To Cart</span>
                                </button>
                                <button
                                    onClick={() => {
                                        setMiniCartOpen(false);
                                        onNavigate('checkout');
                                    }}
                                    className="w-full py-3 px-4 bg-gradient-to-r from-pink-500 to-violet-500 hover:opacity-90 rounded-xl text-center text-xs font-black text-white shadow-lg transition flex items-center justify-center space-x-1.5"
                                >
                                    <CreditCard className="w-4 h-4" />
                                    <span>Buy Now</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
