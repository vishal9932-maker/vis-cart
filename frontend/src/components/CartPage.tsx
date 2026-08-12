'use client';

import React, { useState } from 'react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { Trash2, Plus, Minus, Ticket, ShoppingBag, ArrowRight } from 'lucide-react';

interface CartPageProps {
    onNavigate: (page: string) => void;
}

export default function CartPage({ onNavigate }: CartPageProps) {
    const {
        items,
        removeItem,
        updateQuantity,
        getSubtotal,
        getTax,
        getShipping,
        getTotal,
        applyCoupon,
        couponCode,
        discountAmount
    } = useCartStore();

    const { isAuthenticated } = useAuthStore();
    const [promoText, setPromoText] = useState('');
    const [promoError, setPromoError] = useState(false);
    const [promoSuccess, setPromoSuccess] = useState(false);

    const handleApplyPromo = async (e: React.FormEvent) => {
        e.preventDefault();
        setPromoError(false);
        setPromoSuccess(false);

        if (promoText.trim()) {
            const valid = await applyCoupon(promoText);
            if (valid) {
                setPromoSuccess(true);
            } else {
                setPromoError(true);
            }
        }
    };

    const handleCheckoutRedirect = () => {
        if (isAuthenticated) {
            onNavigate('checkout');
        } else {
            onNavigate('auth');
        }
    };

    if (items.length === 0) {
        return (
            <div className="flex-1 w-full bg-zinc-950 flex flex-col justify-center items-center py-20 px-4 text-center">
                <div className="p-4 bg-zinc-900 border border-white/5 rounded-full text-zinc-600 mb-6">
                    <ShoppingBag className="w-12 h-12" />
                </div>
                <h2 className="text-2xl font-black text-white">Your Shopping Cart is Empty</h2>
                <p className="text-zinc-500 font-light max-w-sm mt-2">
                    Add premium tech accessories, headphones, or smartphones to get started!
                </p>
                <button
                    onClick={() => onNavigate('home')}
                    className="mt-8 px-8 py-3.5 rounded-full bg-gradient-pink-purple hover:opacity-90 font-bold text-sm tracking-wide text-white transition duration-200 cursor-pointer"
                >
                    Browse Marketplace Catalog
                </button>
            </div>
        );
    }

    return (
        <div className="flex-1 w-full bg-zinc-950 text-zinc-100 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <h1 className="text-3xl font-black mb-8 flex items-center space-x-2">
                    <span>Shopping Cart Overview</span>
                    <span className="text-sm font-semibold text-zinc-500 bg-zinc-900 px-3 py-1 rounded-full border border-white/5">
                        {items.reduce((sum, i) => sum + i.quantity, 0)} Items
                    </span>
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    {/* Left: Items list */}
                    <div className="lg:col-span-2 space-y-4">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                            >
                                <div className="flex items-center space-x-4">
                                    <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-xl bg-zinc-900" />
                                    <div>
                                        <h3 className="font-bold text-sm text-zinc-200 line-clamp-1">{item.name}</h3>
                                        {item.variantName && (
                                            <p className="text-xs text-violet-400 font-semibold mt-0.5">{item.variantName}</p>
                                        )}
                                        <p className="text-xs text-zinc-500 mt-1">SKU: {item.sku}</p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-8">
                                    {/* Quantity controls */}
                                    <div className="flex items-center space-x-2 border border-white/10 bg-zinc-950/70 p-1.5 rounded-lg">
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            className="p-1 rounded text-zinc-400 hover:text-white transition focus:outline-none"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="text-xs font-bold text-zinc-200 w-6 text-center">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            className="p-1 rounded text-zinc-400 hover:text-white transition focus:outline-none"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    {/* Price */}
                                    <div className="text-right min-w-[90px]">
                                        <p className="text-sm font-black text-white">&#8377;{(item.price * item.quantity).toLocaleString()}</p>
                                        <p className="text-[10px] text-zinc-500 mt-0.5">&#8377;{item.price.toLocaleString()} each</p>
                                    </div>

                                    {/* Trash */}
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="p-2 border border-white/5 hover:border-pink-500/20 text-zinc-500 hover:text-pink-400 bg-zinc-900/40 rounded-xl transition cursor-pointer"
                                    >
                                        <Trash2 className="w-4.5 h-4.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Right: Totals summary */}
                    <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
                        <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Transaction Summary</h3>

                        <div className="space-y-3.5 text-xs text-zinc-400 border-b border-white/5 pb-4">
                            <div className="flex justify-between">
                                <span>Subtotal amount</span>
                                <span className="text-zinc-200 font-bold">&#8377;{getSubtotal().toLocaleString()}</span>
                            </div>

                            {discountAmount > 0 && (
                                <div className="flex justify-between text-pink-400">
                                    <span>Coupon discount ({couponCode})</span>
                                    <span className="font-bold">-&#8377;{discountAmount.toLocaleString()}</span>
                                </div>
                            )}

                            <div className="flex justify-between">
                                <span>Estimated GST (18%)</span>
                                <span className="text-zinc-200 font-bold">&#8377;{getTax().toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between">
                                <span>Delivery fees</span>
                                <span className="text-zinc-200 font-bold">
                                    {getShipping() === 0 ? 'FREE' : `\u20B9${getShipping().toLocaleString()}`}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-between items-baseline">
                            <span className="text-sm font-bold text-zinc-200">Total charge</span>
                            <span className="text-2xl font-black text-white">&#8377;{getTotal().toLocaleString()}</span>
                        </div>

                        {/* Promo Code input */}
                        <form onSubmit={handleApplyPromo} className="pt-2">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                                Apply Promo / Voucher Code
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="e.g. VISCART10"
                                    value={promoText}
                                    onChange={(e) => setPromoText(e.target.value)}
                                    className="flex-1 glass-input rounded-xl py-2 px-3 text-xs w-full uppercase"
                                />
                                <button
                                    type="submit"
                                    className="px-4 py-2 border border-white/10 bg-zinc-900 rounded-xl hover:bg-zinc-800 text-xs font-bold text-white transition flex items-center space-x-1 cursor-pointer"
                                >
                                    <Ticket className="w-3.5 h-3.5" />
                                    <span>Apply</span>
                                </button>
                            </div>

                            {promoSuccess && (
                                <p className="text-[10px] text-emerald-400 font-bold mt-2">Voucher applied successfully! 10% discount subtracted.</p>
                            )}
                            {promoError && (
                                <p className="text-[10px] text-pink-400 font-bold mt-2">Invalid code. Try using: VISCART10</p>
                            )}
                        </form>

                        <button
                            onClick={handleCheckoutRedirect}
                            className="w-full py-4 rounded-xl bg-gradient-pink-purple hover:opacity-90 font-extrabold text-sm tracking-wide text-white transition flex items-center justify-center space-x-2 shadow-lg shadow-violet-500/10 cursor-pointer"
                        >
                            <span>Proceed to Checkout</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
