'use client';
import React, { useState, useRef, useEffect } from 'react';
import {
    Menu, Search, Bell, Moon, Sun, ChevronDown, Plus,
    Store, LogOut, Settings, User, MessageSquare, HelpCircle,
    Package, Tag, FolderOpen, FileText, X, Command,
    ShoppingCart, Users, BarChart3, Zap
} from 'lucide-react';
import { MOCK_NOTIFICATIONS } from './mockData';

interface SellerHeaderProps {
    onToggleSidebar: () => void;
    darkMode: boolean;
    onToggleDark: () => void;
    onNavigate: (section: string) => void;
    storeName: string;
}

const QUICK_ACTIONS = [
    { label: 'Add Product', icon: <Package className="w-4 h-4" />, action: 'products-add', color: 'text-blue-500' },
    { label: 'Create Coupon', icon: <Tag className="w-4 h-4" />, action: 'marketing-coupons', color: 'text-emerald-500' },
    { label: 'Add Category', icon: <FolderOpen className="w-4 h-4" />, action: 'products-categories', color: 'text-violet-500' },
    { label: 'View Orders', icon: <ShoppingCart className="w-4 h-4" />, action: 'orders-all', color: 'text-amber-500' },
    { label: 'Reports', icon: <FileText className="w-4 h-4" />, action: 'reports', color: 'text-pink-500' },
];

const SEARCH_SUGGESTIONS = [
    { label: 'All Orders', icon: <ShoppingCart className="w-3.5 h-3.5" />, section: 'orders-all' },
    { label: 'Products', icon: <Package className="w-3.5 h-3.5" />, section: 'products-all' },
    { label: 'Customers', icon: <Users className="w-3.5 h-3.5" />, section: 'customers' },
    { label: 'Analytics', icon: <BarChart3 className="w-3.5 h-3.5" />, section: 'analytics-revenue' },
    { label: 'Finance', icon: <Zap className="w-3.5 h-3.5" />, section: 'finance-wallet' },
];

export default function SellerHeader({
    onToggleSidebar, darkMode, onToggleDark, onNavigate, storeName
}: SellerHeaderProps) {
    const [showNotifs, setShowNotifs] = useState(false);
    const [showProfile, setShowProfile] = useState(false);
    const [showQuickAdd, setShowQuickAdd] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const searchRef = useRef<HTMLInputElement>(null);
    const notifsRef = useRef<HTMLDivElement>(null);

    const unreadCount = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setShowSearch(true);
                setTimeout(() => searchRef.current?.focus(), 50);
            }
            if (e.key === 'Escape') {
                setShowSearch(false);
                setShowNotifs(false);
                setShowProfile(false);
                setShowQuickAdd(false);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const notifIcon = (type: string) => {
        const map: Record<string, string> = {
            order: '🛒', stock: '⚠️', review: '⭐', return: '↩️', payout: '💰'
        };
        return map[type] || '🔔';
    };

    return (
        <>
            <header className="fixed top-0 right-0 left-0 lg:left-64 z-30 h-16 flex items-center
        bg-white/90 dark:bg-[#0f1117]/90 backdrop-blur-xl
        border-b border-[#E5E7EB] dark:border-white/5
        px-4 gap-4 transition-all duration-300">

                {/* Hamburger */}
                <button
                    onClick={onToggleSidebar}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 text-gray-500 dark:text-gray-400 transition"
                >
                    <Menu className="w-5 h-5" />
                </button>

                {/* Search Bar */}
                <button
                    onClick={() => { setShowSearch(true); setTimeout(() => searchRef.current?.focus(), 50); }}
                    className="flex-1 max-w-md hidden sm:flex items-center gap-3 h-9
            bg-gray-50 dark:bg-white/5 border border-[#E5E7EB] dark:border-white/8
            rounded-xl px-3.5 text-[13px] text-gray-400 hover:border-blue-400 dark:hover:border-blue-500/50 transition cursor-pointer"
                >
                    <Search className="w-4 h-4 shrink-0" />
                    <span className="flex-1 text-left">Search anything...</span>
                    <span className="hidden md:flex items-center gap-1 text-[11px] bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded-md border border-gray-200 dark:border-white/10">
                        <Command className="w-3 h-3" />K
                    </span>
                </button>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Store switcher */}
                <button className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl
          bg-gray-50 dark:bg-white/5 border border-[#E5E7EB] dark:border-white/8
          text-[12px] font-medium text-gray-700 dark:text-gray-300 hover:border-blue-400 transition">
                    <Store className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span className="max-w-[100px] truncate">{storeName}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                </button>

                {/* Help */}
                <button className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 text-gray-400 hover:text-gray-600 dark:hover:text-white transition hidden md:block">
                    <HelpCircle className="w-4.5 h-4.5" />
                </button>

                {/* Messages */}
                <button
                    onClick={() => onNavigate('messages')}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 text-gray-400 hover:text-gray-600 dark:hover:text-white transition hidden md:block">
                    <MessageSquare className="w-4.5 h-4.5" />
                </button>

                {/* Dark mode */}
                <button
                    onClick={onToggleDark}
                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 text-gray-400 hover:text-gray-600 dark:hover:text-white transition"
                >
                    {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
                </button>

                {/* Notifications */}
                <div className="relative" ref={notifsRef}>
                    <button
                        onClick={() => { setShowNotifs(v => !v); setShowProfile(false); setShowQuickAdd(false); }}
                        className="relative p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 text-gray-400 hover:text-gray-600 dark:hover:text-white transition"
                    >
                        <Bell className="w-4.5 h-4.5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#0f1117]" />
                        )}
                    </button>
                    {showNotifs && (
                        <div className="absolute right-0 top-12 w-80 bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] dark:border-white/8">
                                <span className="text-[13px] font-bold text-gray-800 dark:text-white">Notifications</span>
                                <span className="text-[10px] bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">{unreadCount} new</span>
                            </div>
                            <div className="divide-y divide-gray-100 dark:divide-white/5 max-h-72 overflow-y-auto">
                                {MOCK_NOTIFICATIONS.map(n => (
                                    <div key={n.id} className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-white/5 transition cursor-pointer ${!n.read ? 'bg-blue-50/50 dark:bg-blue-500/5' : ''}`}>
                                        <span className="text-lg shrink-0 mt-0.5">{notifIcon(n.type)}</span>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-[12px] leading-snug ${!n.read ? 'font-semibold text-gray-800 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>{n.message}</p>
                                            <p className="text-[10px] text-gray-400 mt-0.5">{n.time}</p>
                                        </div>
                                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#2563EB] shrink-0 mt-1.5" />}
                                    </div>
                                ))}
                            </div>
                            <div className="px-4 py-2.5 border-t border-[#E5E7EB] dark:border-white/8">
                                <button className="text-[12px] text-[#2563EB] font-semibold hover:underline">View all notifications</button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Quick Add Button */}
                <div className="relative">
                    <button
                        onClick={() => { setShowQuickAdd(v => !v); setShowNotifs(false); setShowProfile(false); }}
                        className="flex items-center gap-1.5 h-9 px-4 rounded-xl
              bg-[#2563EB] hover:bg-blue-700 text-white text-[13px] font-semibold
              shadow-lg shadow-blue-500/25 transition select-none"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:block">Quick Add</span>
                    </button>
                    {showQuickAdd && (
                        <div className="absolute right-0 top-12 w-52 bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
                            <div className="py-1.5">
                                {QUICK_ACTIONS.map(a => (
                                    <button
                                        key={a.action}
                                        onClick={() => { onNavigate(a.action); setShowQuickAdd(false); }}
                                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 transition"
                                    >
                                        <span className={a.color}>{a.icon}</span>
                                        <span className="text-[13px] font-medium text-gray-700 dark:text-gray-300">{a.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile */}
                <div className="relative">
                    <button
                        onClick={() => { setShowProfile(v => !v); setShowNotifs(false); setShowQuickAdd(false); }}
                        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/8 transition"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center text-white text-[12px] font-bold">
                            AT
                        </div>
                        <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden sm:block" />
                    </button>
                    {showProfile && (
                        <div className="absolute right-0 top-12 w-56 bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
                            <div className="px-4 py-3 border-b border-[#E5E7EB] dark:border-white/8">
                                <p className="text-[13px] font-bold text-gray-800 dark:text-white">Apex Tech Goods</p>
                                <p className="text-[11px] text-gray-400">seller@apextech.com</p>
                            </div>
                            {[
                                { label: 'Profile', icon: <User className="w-4 h-4" />, section: 'settings' },
                                { label: 'Settings', icon: <Settings className="w-4 h-4" />, section: 'settings' },
                            ].map(item => (
                                <button
                                    key={item.label}
                                    onClick={() => { onNavigate(item.section); setShowProfile(false); }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 transition text-[13px] text-gray-600 dark:text-gray-300"
                                >
                                    {item.icon}<span>{item.label}</span>
                                </button>
                            ))}
                            <div className="border-t border-[#E5E7EB] dark:border-white/8">
                                <button className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-500/10 transition text-[13px] text-red-500">
                                    <LogOut className="w-4 h-4" /><span>Sign Out</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Command Palette / Search Overlay */}
            {showSearch && (
                <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] px-4"
                    onClick={() => setShowSearch(false)}>
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
                    <div className="relative w-full max-w-lg bg-white dark:bg-[#1a1d28] rounded-2xl shadow-2xl border border-[#E5E7EB] dark:border-white/10 overflow-hidden"
                        onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E5E7EB] dark:border-white/8">
                            <Search className="w-4.5 h-4.5 text-gray-400 shrink-0" />
                            <input
                                ref={searchRef}
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search orders, products, customers..."
                                className="flex-1 bg-transparent text-[14px] text-gray-800 dark:text-white placeholder-gray-400 outline-none"
                            />
                            <button onClick={() => setShowSearch(false)}>
                                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                            </button>
                        </div>
                        <div className="py-2">
                            <p className="text-[11px] font-semibold text-gray-400 px-4 py-1.5 uppercase tracking-wider">Quick Navigation</p>
                            {SEARCH_SUGGESTIONS.map(s => (
                                <button
                                    key={s.section}
                                    onClick={() => { onNavigate(s.section); setShowSearch(false); }}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 transition"
                                >
                                    <span className="text-[#2563EB]">{s.icon}</span>
                                    <span className="text-[13px] text-gray-700 dark:text-gray-300">{s.label}</span>
                                </button>
                            ))}
                        </div>
                        <div className="border-t border-[#E5E7EB] dark:border-white/8 px-4 py-2 flex items-center justify-between">
                            <span className="text-[11px] text-gray-400">Press <kbd className="bg-gray-100 dark:bg-white/10 rounded px-1 text-[10px]">ESC</kbd> to close</span>
                            <span className="text-[11px] text-gray-400"><kbd className="bg-gray-100 dark:bg-white/10 rounded px-1 text-[10px]">↑↓</kbd> navigate</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
