'use client';
import React, { useState } from 'react';
import { Search, Filter, Download, Eye, ChevronLeft, ChevronRight, Truck } from 'lucide-react';
import { MOCK_ORDERS } from './mockData';

const STATUS_TABS = ['All', 'Pending', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Returns'];

const ORDER_STATUS_STYLE: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
    PROCESSING: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
    PACKED: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
    SHIPPED: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-400',
    DELIVERED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
    RETURNS: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
};

const PAYMENT_STYLE: Record<string, string> = {
    PAID: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
    REFUNDED: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
};

export default function OrdersPage() {
    const [tab, setTab] = useState('All');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const PER_PAGE = 8;

    const filtered = MOCK_ORDERS.filter(o => {
        const matchTab = tab === 'All' || o.status === tab.toUpperCase() || (tab === 'Returns' && o.status === 'CANCELLED');
        const matchSearch = o.id.toLowerCase().includes(search.toLowerCase()) || o.customer.name.toLowerCase().includes(search.toLowerCase()) || o.product.toLowerCase().includes(search.toLowerCase());
        return matchTab && matchSearch;
    });

    const totalPages = Math.ceil(filtered.length / PER_PAGE);
    const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    const counts: Record<string, number> = { All: MOCK_ORDERS.length };
    MOCK_ORDERS.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1; });

    const stats = [
        { label: 'Total Orders', val: MOCK_ORDERS.length, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
        { label: 'Pending', val: MOCK_ORDERS.filter(o => o.status === 'PENDING').length, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-500/10' },
        { label: 'Shipped', val: MOCK_ORDERS.filter(o => o.status === 'SHIPPED').length, color: 'text-cyan-600', bg: 'bg-cyan-50 dark:bg-cyan-500/10' },
        { label: 'Delivered', val: MOCK_ORDERS.filter(o => o.status === 'DELIVERED').length, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-[26px] font-black text-gray-900 dark:text-white">Orders</h1>
                    <p className="text-[13px] text-gray-500 dark:text-gray-400">Manage and track all your store orders</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 text-[13px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition">
                    <Download className="w-4 h-4" /> Export Orders
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map(s => (
                    <div key={s.label} className={`${s.bg} border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-4 flex items-center gap-3`}>
                        <p className={`text-[26px] font-black ${s.color}`}>{s.val}</p>
                        <p className="text-[12px] text-gray-500 dark:text-gray-400 font-medium leading-tight">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Table Card */}
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                {/* Tabs */}
                <div className="flex overflow-x-auto border-b border-[#E5E7EB] dark:border-white/8 px-5 gap-0">
                    {STATUS_TABS.map(t => (
                        <button
                            key={t}
                            onClick={() => { setTab(t); setPage(1); }}
                            className={`flex items-center gap-1.5 px-4 py-3.5 text-[12.5px] font-semibold whitespace-nowrap border-b-2 transition ${tab === t
                                ? 'border-[#2563EB] text-[#2563EB]'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                        >
                            {t}
                            {counts[t.toUpperCase()] !== undefined && (
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${tab === t ? 'bg-blue-100 dark:bg-blue-500/20 text-[#2563EB]' : 'bg-gray-100 dark:bg-white/8 text-gray-400'}`}>
                                    {t === 'All' ? MOCK_ORDERS.length : (counts[t.toUpperCase()] || 0)}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Search */}
                <div className="px-5 py-3 border-b border-[#E5E7EB] dark:border-white/8">
                    <div className="relative max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search order ID, customer..."
                            className="w-full pl-9 pr-4 py-1.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[12.5px] text-gray-700 dark:text-gray-200 placeholder-gray-400 outline-none focus:border-blue-400 transition"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#E5E7EB] dark:border-white/5 bg-gray-50/50 dark:bg-white/2">
                                {['Order ID', 'Customer', 'Product', 'Items', 'Amount', 'Status', 'Payment', 'Shipping', 'Date', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-white/4">
                            {paged.map(order => (
                                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-white/3 transition">
                                    <td className="px-4 py-3 text-[12px] font-mono font-semibold text-[#2563EB] whitespace-nowrap">{order.id}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2.5">
                                            <img src={order.customer.avatar} alt="" className="w-8 h-8 rounded-full" />
                                            <div>
                                                <p className="text-[12.5px] font-semibold text-gray-800 dark:text-white whitespace-nowrap">{order.customer.name}</p>
                                                <p className="text-[10.5px] text-gray-400">{order.city}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-[12.5px] text-gray-600 dark:text-gray-300 max-w-[140px] truncate">{order.product}</td>
                                    <td className="px-4 py-3 text-[12.5px] text-gray-600 dark:text-gray-300">{order.items}</td>
                                    <td className="px-4 py-3 text-[13px] font-semibold text-gray-800 dark:text-white whitespace-nowrap">₹{order.amount.toLocaleString()}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${ORDER_STATUS_STYLE[order.status] || ''}`}>{order.status}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${PAYMENT_STYLE[order.paymentStatus] || ''}`}>{order.paymentStatus}</span>
                                    </td>
                                    <td className="px-4 py-3 text-[11.5px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{order.shippingStatus}</td>
                                    <td className="px-4 py-3 text-[11.5px] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                        {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            <button className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-gray-400 hover:text-[#2563EB] transition">
                                                <Eye className="w-3.5 h-3.5" />
                                            </button>
                                            {(order.status === 'PENDING' || order.status === 'PROCESSING') && (
                                                <button className="p-1.5 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-600 transition">
                                                    <Truck className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {paged.length === 0 && (
                                <tr>
                                    <td colSpan={10} className="text-center py-16 text-gray-400 text-[13px]">No orders found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-5 py-3 border-t border-[#E5E7EB] dark:border-white/8">
                    <p className="text-[12px] text-gray-400">
                        Showing {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
                    </p>
                    <div className="flex items-center gap-1.5">
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-white/10 text-gray-400 hover:text-gray-600 disabled:opacity-40 transition">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        {Array.from({ length: Math.max(totalPages, 1) }, (_, i) => i + 1).map(n => (
                            <button key={n} onClick={() => setPage(n)}
                                className={`w-8 h-8 rounded-lg text-[12.5px] font-semibold transition ${page === n ? 'bg-[#2563EB] text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/8'}`}>
                                {n}
                            </button>
                        ))}
                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-white/10 text-gray-400 hover:text-gray-600 disabled:opacity-40 transition">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
