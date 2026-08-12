'use client';
import React from 'react';
import { Users, Crown, Award, Medal } from 'lucide-react';
import { MOCK_CUSTOMERS } from './mockData';

const TIER_STYLES: Record<string, { cls: string; icon: React.ReactNode }> = {
    Platinum: { cls: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400', icon: <Crown className="w-3 h-3" /> },
    Gold: { cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400', icon: <Award className="w-3 h-3" /> },
    Silver: { cls: 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300', icon: <Medal className="w-3 h-3" /> },
    Bronze: { cls: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400', icon: <Medal className="w-3 h-3" /> },
};

export default function CustomersPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-[26px] font-black text-gray-900 dark:text-white">Customers</h1>
                <p className="text-[13px] text-gray-500 dark:text-gray-400">Track your top buyers and customer insights</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { label: 'Total Customers', val: '934', color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-500/10' },
                    { label: 'Returning Customers', val: '612', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
                    { label: 'New This Month', val: '87', color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-500/10' },
                ].map(s => (
                    <div key={s.label} className={`${s.bg} border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-5 flex items-center gap-4`}>
                        <Users className={`w-8 h-8 ${s.color}`} />
                        <div>
                            <p className={`text-[28px] font-black ${s.color}`}>{s.val}</p>
                            <p className="text-[12px] text-gray-500 dark:text-gray-400">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Top Buyers Table */}
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-white/8">
                    <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Top Customers</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#E5E7EB] dark:border-white/5 bg-gray-50/50 dark:bg-white/2">
                                {['Customer', 'Email', 'Orders', 'Total Spent', 'Last Order', 'Tier'].map(h => (
                                    <th key={h} className="text-left px-5 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-white/4">
                            {MOCK_CUSTOMERS.map((c, idx) => {
                                const tier = TIER_STYLES[c.tier];
                                return (
                                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-white/3 transition">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <span className="text-[12px] font-bold text-gray-300 dark:text-white/30 w-4">#{idx + 1}</span>
                                                <img src={c.avatar} alt="" className="w-9 h-9 rounded-full bg-gray-100" />
                                                <p className="text-[13px] font-semibold text-gray-800 dark:text-white">{c.name}</p>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-[12.5px] text-gray-500 dark:text-gray-400">{c.email}</td>
                                        <td className="px-5 py-4 text-[13px] font-semibold text-gray-800 dark:text-white">{c.orders}</td>
                                        <td className="px-5 py-4 text-[13px] font-semibold text-gray-800 dark:text-white">₹{c.totalSpent.toLocaleString()}</td>
                                        <td className="px-5 py-4 text-[12.5px] text-gray-500 dark:text-gray-400">{c.lastOrder}</td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${tier?.cls}`}>
                                                {tier?.icon}{c.tier}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
