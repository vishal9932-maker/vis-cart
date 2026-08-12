'use client';

import React, { useState } from 'react';
import {
    ShieldAlert,
    Trash2,
    Activity,
    Server,
    ToggleLeft,
    ToggleRight,
    AlertOctagon,
    RefreshCw,
    Search,
    CheckCircle2
} from 'lucide-react';

interface AdminDashboardProps {
    onNavigate: (page: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
    // Config toggles
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [forceMfa, setForceMfa] = useState(true);
    const [aiMatchingEnabled, setAiMatchingEnabled] = useState(true);

    // Search filter
    const [searchTerm, setSearchTerm] = useState('');

    // Mock real-time audit/fraud logs
    const [logs, setLogs] = useState([
        { id: 'log-1', timestamp: '2026-07-22T15:20:00Z', eventType: 'VELOCITY_ALERT', user: 'buyer42@gmail.com', description: 'User made 5 orders under 10 seconds. Flagged for review.', status: 'PENDING', risk: 'HIGH' },
        { id: 'log-2', timestamp: '2026-07-22T14:15:30Z', eventType: 'AUTH_SUCCESS', user: 'admin@viscart.com', description: 'Superadmin credentials logged in from Chennai node.', status: 'RESOLVED', risk: 'LOW' },
        { id: 'log-3', timestamp: '2026-07-22T13:40:02Z', eventType: 'PAYMENT_MISMATCH', user: 'guest_user98', description: 'Stripe webhook returned shipping zip card verification failure.', status: 'RESOLVED', risk: 'MEDIUM' },
        { id: 'log-4', timestamp: '2026-07-22T10:02:11Z', eventType: 'STORE_CREATE', user: 'seller@viscart.com', description: 'Merchant Apex Goods registered successfully.', status: 'RESOLVED', risk: 'LOW' },
        { id: 'log-5', timestamp: '2026-07-22T08:12:00Z', eventType: 'WALLET_ABUSE_FLAG', user: 'cheater@yahoo.com', description: 'Simulated loyalty credit balance jumped by +10,000 points.', status: 'PENDING', risk: 'CRITICAL' }
    ]);

    const handleResolveAlert = (id: string) => {
        setLogs(logs.map(log => log.id === id ? { ...log, status: 'RESOLVED' } : log));
    };

    const filteredLogs = logs.filter(log =>
        log.eventType.includes(searchTerm.toUpperCase()) ||
        log.user.includes(searchTerm) ||
        log.description.includes(searchTerm)
    );

    return (
        <div className="flex-1 w-full bg-zinc-950 text-zinc-105 pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

                {/* Header banner */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/5 pb-6 mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-white flex items-center space-x-2.5">
                            <ShieldAlert className="w-8 h-8 text-pink-500" />
                            <span>VisCart Control Tower</span>
                        </h1>
                        <p className="text-zinc-500 text-sm mt-1">Superadmin system metrics, real-time fraud velocity audits, and config keys.</p>
                    </div>
                    <button
                        onClick={() => setLogs([...logs])}
                        className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-zinc-900 border border-white/10 rounded-xl hover:bg-zinc-800 text-xs font-bold text-zinc-200 transition"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Force System Sync</span>
                    </button>
                </div>

                {/* Top metrics grids */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 mb-8">

                    <div className="glass-panel p-5 rounded-2xl border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">System Thruput</p>
                        <div className="flex items-baseline space-x-2 mt-2">
                            <span className="text-2xl font-black text-white">99.98%</span>
                            <span className="text-xs text-emerald-400 font-bold">Uptime OK</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-2 font-mono flex items-center">
                            <Activity className="w-3.5 h-3.5 text-violet-400 mr-1 animate-pulse" />
                            <span>Gateway latency: 42ms</span>
                        </p>
                    </div>

                    <div className="glass-panel p-5 rounded-2xl border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Registered Sellers</p>
                        <div className="flex items-baseline space-x-2 mt-2">
                            <span className="text-2xl font-black text-white">124 Merchants</span>
                            <span className="text-xs text-violet-400 font-bold">+3 today</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-2">Store approvals queue: 0</p>
                    </div>

                    <div className="glass-panel p-5 rounded-2xl border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Active Transactions</p>
                        <div className="flex items-baseline space-x-2 mt-2">
                            <span className="text-2xl font-black text-white">&#8377;6,42,800</span>
                            <span className="text-xs text-pink-400 font-bold">18 Trades/hr</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-2">Stripe: 72% | Razorpay: 28%</p>
                    </div>

                    <div className="glass-panel p-5 rounded-2xl border border-white/5">
                        <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Flagged Risk Logs</p>
                        <div className="flex items-baseline space-x-2 mt-2">
                            <span className="text-2xl font-black text-pink-400">
                                {logs.filter(l => l.status === 'PENDING').length} Alerts
                            </span>
                            <span className="text-xs text-amber-500 font-black animate-pulse">ACTION REQD</span>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-2">Loyalty cheats: 1 detected</p>
                    </div>

                </div>

                {/* Columns grid: Left is configuration switches, Right is Risk Logs table */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Settings columns */}
                    <div className="space-y-6">
                        <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-6">
                            <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center space-x-2 border-b border-white/5 pb-3">
                                <Server className="w-4.5 h-4.5 text-violet-400" />
                                <span>Feature Flags Console</span>
                            </h3>

                            {/* Maintenance Toggle */}
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-xs font-bold text-zinc-300">Global Maintenance Mode</h4>
                                    <p className="text-[10px] text-zinc-500 mt-1">If enabled, visitors will see fallback warnings.</p>
                                </div>
                                <button
                                    onClick={() => setMaintenanceMode(!maintenanceMode)}
                                    className="focus:outline-none transition cursor-pointer text-zinc-400 hover:text-white"
                                >
                                    {maintenanceMode ? (
                                        <ToggleRight className="w-8 h-8 text-pink-500" />
                                    ) : (
                                        <ToggleLeft className="w-8 h-8 opacity-40" />
                                    )}
                                </button>
                            </div>

                            {/* MFA Toggle */}
                            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                                <div>
                                    <h4 className="text-xs font-bold text-zinc-300">Forced MFA Auditing</h4>
                                    <p className="text-[10px] text-zinc-500 mt-1">Enforce Google TOTP verification for all merchant logins.</p>
                                </div>
                                <button
                                    onClick={() => setForceMfa(!forceMfa)}
                                    className="focus:outline-none transition cursor-pointer text-zinc-400 hover:text-white"
                                >
                                    {forceMfa ? (
                                        <ToggleRight className="w-8 h-8 text-pink-500" />
                                    ) : (
                                        <ToggleLeft className="w-8 h-8 opacity-40" />
                                    )}
                                </button>
                            </div>

                            {/* AI matching recommendation Toggle */}
                            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                                <div>
                                    <h4 className="text-xs font-bold text-zinc-300">AI Scoring & Matching</h4>
                                    <p className="text-[10px] text-zinc-500 mt-1">Simulate cross-sell neural suggestions on item load.</p>
                                </div>
                                <button
                                    onClick={() => setAiMatchingEnabled(!aiMatchingEnabled)}
                                    className="focus:outline-none transition cursor-pointer text-zinc-400 hover:text-white"
                                >
                                    {aiMatchingEnabled ? (
                                        <ToggleRight className="w-8 h-8 text-pink-500" />
                                    ) : (
                                        <ToggleLeft className="w-8 h-8 opacity-40" />
                                    )}
                                </button>
                            </div>

                        </div>
                    </div>

                    {/* Audit trace logs grid */}
                    <div className="lg:col-span-2 space-y-4">

                        <div className="glass-panel p-6 rounded-3xl border border-white/10">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center space-x-2">
                                    <AlertOctagon className="w-4.5 h-4.5 text-pink-500" />
                                    <span>Real-Time Audit & Risk Engine Traces</span>
                                </h3>

                                {/* Compact log filter input */}
                                <div className="relative w-44">
                                    <input
                                        type="text"
                                        placeholder="Search logs..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full glass-input rounded-full py-1.5 pl-3 pr-8 text-xxs focus:outline-none"
                                    />
                                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute right-2.5 top-2" />
                                </div>
                            </div>

                            {/* Scroller logs lists */}
                            <div className="space-y-4.5 max-h-[300px] overflow-y-auto pr-2">
                                {filteredLogs.map((log) => (
                                    <div
                                        key={log.id}
                                        className="p-4 rounded-2xl bg-zinc-950/70 border border-white/5 text-xs space-y-3.5 flex flex-col justify-between"
                                    >
                                        <div className="flex justify-between items-start">
                                            <div>
                                                {/* Event type and Date */}
                                                <div className="flex items-center space-x-1.5">
                                                    <span className="font-mono font-black text-zinc-200 tracking-wider">{log.eventType}</span>
                                                    <span className="text-[9px] text-zinc-650 font-bold bg-zinc-900 border border-white/5 px-2 py-0.5 rounded text-zinc-500">
                                                        {new Date(log.timestamp).toLocaleTimeString()}
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-zinc-500 mt-1 font-semibold">Associated Account: <span className="text-zinc-300">{log.user}</span></p>
                                            </div>

                                            {/* Badges for Risky parameters */}
                                            <span className={`px-2 py-0.5 rounded text-[8px] font-black tracking-widest ${log.risk === 'CRITICAL'
                                                ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                                                : log.risk === 'HIGH'
                                                    ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20'
                                                    : log.risk === 'MEDIUM'
                                                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                                        : 'bg-zinc-800 text-zinc-400'
                                                }`}>
                                                {log.risk}
                                            </span>
                                        </div>

                                        <p className="text-zinc-400 text-xs italic font-light">&ldquo;{log.description}&rdquo;</p>

                                        {/* Action buttons */}
                                        <div className="flex justify-between items-center border-t border-white/5 pt-3">
                                            <span className={`text-[9px] font-bold ${log.status === 'RESOLVED' ? 'text-emerald-400' : 'text-amber-500'}`}>
                                                STATUS: {log.status}
                                            </span>
                                            {log.status === 'PENDING' && (
                                                <button
                                                    onClick={() => handleResolveAlert(log.id)}
                                                    className="flex items-center space-x-1 px-3 py-1.5 bg-zinc-900 border border-emerald-500/20 hover:border-emerald-500/50 text-emerald-400 rounded-lg text-[9px] font-bold uppercase transition"
                                                >
                                                    <CheckCircle2 className="w-3 h-3" />
                                                    <span>Resolve Issue</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}

                                {filteredLogs.length === 0 && (
                                    <div className="text-center py-8 text-zinc-500 text-xs">
                                        No risk audits or velocity exceptions matched this description.
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
}
