'use client';
import React, { useState } from 'react';
import {
    Wallet, ArrowDownLeft, ArrowUpRight, Download, FileText,
    TrendingUp, IndianRupee, Clock, CheckCircle, AlertTriangle
} from 'lucide-react';
import { MOCK_ANALYTICS, MOCK_TRANSACTIONS } from './mockData';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { MOCK_REVENUE_CHART } from './mockData';

const TX_TYPE_STYLE: Record<string, { cls: string; icon: React.ReactNode }> = {
    credit: {
        cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
        icon: <ArrowDownLeft className="w-3.5 h-3.5" />,
    },
    debit: {
        cls: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
        icon: <ArrowUpRight className="w-3.5 h-3.5" />,
    },
};

const TX_STATUS_STYLE: Record<string, string> = {
    completed: 'text-emerald-600 dark:text-emerald-400',
    pending: 'text-amber-600 dark:text-amber-400',
};

function FinanceCard({ label, amount, sub, icon, iconBg, variant = 'default' }: {
    label: string; amount: string; sub: string;
    icon: React.ReactNode; iconBg: string; variant?: string;
}) {
    return (
        <div className={`relative rounded-2xl p-6 border overflow-hidden shadow-sm transition hover:shadow-lg hover:-translate-y-0.5 duration-300
      ${variant === 'primary'
                ? 'bg-gradient-to-br from-[#2563EB] to-[#1d4ed8] border-blue-600 text-white'
                : 'bg-white dark:bg-[#1a1d28] border-[#E5E7EB] dark:border-white/8'}`}>
            <div className={`absolute -top-4 -right-4 w-24 h-24 rounded-full opacity-20 ${variant === 'primary' ? 'bg-white' : 'bg-blue-100'}`} />
            <div className="flex items-start justify-between mb-4">
                <p className={`text-[12px] font-semibold uppercase tracking-wider ${variant === 'primary' ? 'text-blue-100' : 'text-gray-400'}`}>{label}</p>
                <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>{icon}</div>
            </div>
            <h3 className={`text-[30px] font-black leading-none ${variant === 'primary' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{amount}</h3>
            <p className={`text-[12px] mt-2 ${variant === 'primary' ? 'text-blue-100' : 'text-gray-400'}`}>{sub}</p>
        </div>
    );
}

export default function FinancePage() {
    const [activeTab, setActiveTab] = useState<'all' | 'credit' | 'debit'>('all');
    const transactions = MOCK_TRANSACTIONS.filter(t => activeTab === 'all' || t.type === activeTab);

    const payoutData = MOCK_REVENUE_CHART.map(d => ({ date: d.date, amount: Math.round(d.revenue * 0.92) }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-[26px] font-black text-gray-900 dark:text-white">Finance</h1>
                    <p className="text-[13px] text-gray-500 dark:text-gray-400">Wallet, payouts, and transaction history</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 text-[13px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <FileText className="w-4 h-4" /> Download Invoice
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-[13px] font-semibold shadow-lg shadow-blue-500/25 transition">
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            {/* Finance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <FinanceCard
                    label="Wallet Balance"
                    amount={`₹${(MOCK_ANALYTICS.walletBalance / 1000).toFixed(1)}K`}
                    sub="Available for withdrawal"
                    icon={<Wallet className="w-5 h-5 text-white" />}
                    iconBg="bg-white/20"
                    variant="primary"
                />
                <FinanceCard
                    label="Pending Payout"
                    amount={`₹${(MOCK_ANALYTICS.pendingPayout / 1000).toFixed(1)}K`}
                    sub="Scheduled for 26 Jul 2026"
                    icon={<Clock className="w-5 h-5 text-amber-600" />}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                />
                <FinanceCard
                    label="Total Revenue"
                    amount={`₹${(MOCK_ANALYTICS.monthlyRevenue / 1000).toFixed(0)}K`}
                    sub="+22.7% this month"
                    icon={<TrendingUp className="w-5 h-5 text-emerald-600" />}
                    iconBg="bg-emerald-50 dark:bg-emerald-500/10"
                />
                <FinanceCard
                    label="Completed Payouts"
                    amount={`₹${(MOCK_ANALYTICS.monthlyRevenue * 0.72 / 1000).toFixed(0)}K`}
                    sub="7 payouts this month"
                    icon={<CheckCircle className="w-5 h-5 text-violet-600" />}
                    iconBg="bg-violet-50 dark:bg-violet-500/10"
                />
            </div>

            {/* Charts + Transactions */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Payout History Chart */}
                <div className="xl:col-span-2 bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-6 shadow-sm">
                    <h2 className="text-[16px] font-bold text-gray-900 dark:text-white mb-1">Revenue & Payouts</h2>
                    <p className="text-[12px] text-gray-400 mb-5">Monthly settlement history</p>
                    <div className="h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={payoutData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="finGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-100 dark:text-white/5" />
                                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: 'var(--tw-color, #1a1d28)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                                    formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Payout']}
                                />
                                <Area type="monotone" dataKey="amount" stroke="#2563EB" strokeWidth={2.5} fill="url(#finGrad)" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-6 shadow-sm space-y-4">
                    <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Payout Schedule</h2>
                    {[
                        { label: 'Next Payout', val: '26 Jul 2026', sub: '₹38,200', color: 'text-[#2563EB]' },
                        { label: 'Settlement Cycle', val: 'T+7 Days', sub: 'After delivery', color: 'text-emerald-600' },
                        { label: 'Platform Fee', val: '2.5%', sub: 'Per transaction', color: 'text-violet-600' },
                        { label: 'TDS Deduction', val: '1%', sub: 'Section 194‑O TDS', color: 'text-amber-600' },
                        { label: 'GST on Fees', val: '18%', sub: 'On platform commission', color: 'text-pink-600' },
                    ].map(r => (
                        <div key={r.label} className="flex items-center justify-between py-2 border-b border-[#E5E7EB] dark:border-white/5 last:border-0">
                            <div>
                                <p className="text-[12.5px] font-semibold text-gray-700 dark:text-gray-300">{r.label}</p>
                                <p className="text-[11px] text-gray-400">{r.sub}</p>
                            </div>
                            <span className={`text-[14px] font-black ${r.color}`}>{r.val}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Transactions */}
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-[#E5E7EB] dark:border-white/8">
                    <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Transaction History</h2>
                    <div className="flex bg-gray-100 dark:bg-white/8 rounded-xl p-0.5">
                        {(['all', 'credit', 'debit'] as const).map(t => (
                            <button key={t} onClick={() => setActiveTab(t)}
                                className={`px-4 py-1.5 rounded-xl text-[12px] font-semibold capitalize transition ${activeTab === t ? 'bg-white dark:bg-[#1a1d28] text-gray-800 dark:text-white shadow-sm' : 'text-gray-500'}`}>
                                {t}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="divide-y divide-gray-50 dark:divide-white/4">
                    {transactions.map(tx => (
                        <div key={tx.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 dark:hover:bg-white/3 transition">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${TX_TYPE_STYLE[tx.type]?.cls}`}>
                                {TX_TYPE_STYLE[tx.type]?.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-semibold text-gray-800 dark:text-white truncate">{tx.description}</p>
                                <p className="text-[11px] text-gray-400">{tx.date} · <span className={TX_STATUS_STYLE[tx.status]}>{tx.status}</span></p>
                            </div>
                            <div className="text-right shrink-0">
                                <p className={`text-[14px] font-black ${tx.type === 'credit' ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                                    {tx.type === 'credit' ? '+' : '−'}₹{tx.amount.toLocaleString()}
                                </p>
                            </div>
                            <button className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/8 text-gray-400 transition">
                                <Download className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
