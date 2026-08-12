'use client';
import React, { useState, useEffect } from 'react';
import {
    TrendingUp, TrendingDown, ShoppingCart, Package,
    Users, BarChart3, Clock, AlertTriangle, IndianRupee
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Bar, BarChart, Legend
} from 'recharts';
import {
    MOCK_ANALYTICS, MOCK_REVENUE_CHART, MOCK_TODAY_HOURLY,
    MOCK_ORDERS, MOCK_LOW_STOCK, MOCK_PRODUCTS
} from './mockData';

// ─── KPI Card ───────────────────────────────────────────────────────────────
interface KpiCardProps {
    title: string;
    value: string;
    growth: number;
    icon: React.ReactNode;
    iconBg: string;
    sparkData?: number[];
    sparkColor?: string;
    prefix?: string;
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const w = 80, h = 32;
    const pts = data.map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((v - min) / range) * (h - 4) - 2;
        return `${x},${y}`;
    }).join(' ');
    const area = `M0,${h} L${pts.split(' ').map(p => p).join(' L')} L${w},${h} Z`;
    return (
        <svg width={w} height={h} className="overflow-visible">
            <defs>
                <linearGradient id={`sg-${color}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
            </defs>
            <path d={area} fill={`url(#sg-${color})`} />
            <polyline points={pts} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function KpiCard({ title, value, growth, icon, iconBg, sparkData, sparkColor = '#2563EB', prefix = '' }: KpiCardProps) {
    const [displayed, setDisplayed] = useState(0);
    const target = parseFloat(value.replace(/[^0-9.]/g, ''));

    useEffect(() => {
        let start = 0;
        const step = target / 40;
        const timer = setInterval(() => {
            start += step;
            if (start >= target) { setDisplayed(target); clearInterval(timer); }
            else setDisplayed(start);
        }, 16);
        return () => clearInterval(timer);
    }, [target]);

    const displayVal = prefix === '₹'
        ? `₹${displayed >= 100000 ? (displayed / 100000).toFixed(1) + 'L' : displayed >= 1000 ? (displayed / 1000).toFixed(1) + 'K' : Math.round(displayed)}`
        : prefix === '%'
            ? `${displayed.toFixed(1)}%`
            : Math.round(displayed).toLocaleString();

    const isPos = growth >= 0;

    return (
        <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-5
      shadow-sm hover:shadow-lg dark:hover:shadow-black/30 transition-all duration-300 hover:-translate-y-0.5 group">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <p className="text-[11.5px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">{title}</p>
                    <h3 className="text-[28px] font-black text-gray-900 dark:text-white leading-none">{displayVal}</h3>
                </div>
                <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    {icon}
                </div>
            </div>
            <div className="flex items-end justify-between">
                <div className={`flex items-center gap-1 text-[12px] font-semibold ${isPos ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                    {isPos ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    <span>{isPos ? '+' : ''}{growth}% vs last month</span>
                </div>
                {sparkData && <Sparkline data={sparkData} color={sparkColor} />}
            </div>
        </div>
    );
}

// ─── Status Badge ────────────────────────────────────────────────────────────
const STATUS_STYLES: Record<string, string> = {
    DELIVERED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    SHIPPED: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
    PROCESSING: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
    PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
    CANCELLED: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
    PAID: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    REFUNDED: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
};

function StatusBadge({ status }: { status: string }) {
    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-600'}`}>
            {status}
        </span>
    );
}

// ─── Chart Date Filter ───────────────────────────────────────────────────────
const DATE_FILTERS = ['Today', 'Week', 'Month', 'Year'];
const CHART_METRICS = ['revenue', 'orders', 'profit', 'visitors'];
const METRIC_COLORS: Record<string, string> = {
    revenue: '#2563EB', orders: '#10B981', profit: '#7C3AED', visitors: '#F59E0B'
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/10 rounded-xl p-3 shadow-xl text-[12px]">
            <p className="font-bold text-gray-700 dark:text-white mb-2">{label}</p>
            {payload.map((p: any) => (
                <div key={p.dataKey} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-gray-500 dark:text-gray-400 capitalize">{p.dataKey}:</span>
                    <span className="font-semibold text-gray-800 dark:text-white">
                        {p.dataKey === 'revenue' || p.dataKey === 'profit'
                            ? `₹${p.value.toLocaleString()}`
                            : p.value.toLocaleString()}
                    </span>
                </div>
            ))}
        </div>
    );
}

// ─── Main Dashboard Home ─────────────────────────────────────────────────────
interface DashboardHomeProps {
    products?: any[];
}

// ─── Main Dashboard Home ─────────────────────────────────────────────────────
export default function DashboardHome({ products }: DashboardHomeProps) {
    const [dateFilter, setDateFilter] = useState('Month');
    const [activeMetrics, setActiveMetrics] = useState<Set<string>>(new Set(['revenue', 'orders']));
    const [chartType, setChartType] = useState<'area' | 'bar'>('area');

    const activeProducts = products || MOCK_PRODUCTS;

    const toggleMetric = (m: string) => {
        setActiveMetrics(prev => {
            const next = new Set(prev);
            if (next.has(m) && next.size > 1) next.delete(m);
            else next.add(m);
            return next;
        });
    };

    const chartData = dateFilter === 'Today' ? MOCK_TODAY_HOURLY.map(d => ({ ...d, date: d.hour + ':00', orders: Math.round(d.revenue / 120), profit: Math.round(d.revenue * 0.32), visitors: Math.round(d.revenue / 8) })) : MOCK_REVENUE_CHART;
    const sparkRevenue = MOCK_REVENUE_CHART.map(d => d.revenue);
    const sparkOrders = MOCK_REVENUE_CHART.map(d => d.orders);
    const sparkVisitors = MOCK_REVENUE_CHART.map(d => d.visitors);

    // Compute Low Stock
    const computedLowStock = activeProducts.filter(p => p.stock >= 0 && p.stock <= 5).map(p => ({
        id: p.id,
        name: p.name,
        stock: p.stock,
        threshold: 5,
        image: p.image || (p.images && p.images[0]?.url) || (p.images && typeof p.images[0] === 'string' ? p.images[0] : null) || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
        warehouse: 'Main Warehouse (Mumbai)'
    }));
    const lowStockList = computedLowStock.length > 0 ? computedLowStock.slice(0, 4) : MOCK_LOW_STOCK;

    // Top Products
    const topProductsList = [...activeProducts]
        .sort((a, b) => (Number(b.sales) || 0) - (Number(a.sales) || 0))
        .slice(0, 5);

    const KPI_CARDS: KpiCardProps[] = [
        { title: "Today's Revenue", value: `${MOCK_ANALYTICS.todayRevenue}`, growth: MOCK_ANALYTICS.todayRevenueGrowth, prefix: '₹', icon: <IndianRupee className="w-5 h-5 text-[#2563EB]" />, iconBg: 'bg-blue-50 dark:bg-blue-500/10', sparkData: MOCK_TODAY_HOURLY.map(d => d.revenue), sparkColor: '#2563EB' },
        { title: 'Monthly Revenue', value: `${MOCK_ANALYTICS.monthlyRevenue}`, growth: MOCK_ANALYTICS.monthlyRevenueGrowth, prefix: '₹', icon: <BarChart3 className="w-5 h-5 text-[#7C3AED]" />, iconBg: 'bg-violet-50 dark:bg-violet-500/10', sparkData: sparkRevenue, sparkColor: '#7C3AED' },
        { title: 'Total Orders', value: `${MOCK_ANALYTICS.totalOrders}`, growth: MOCK_ANALYTICS.ordersGrowth, icon: <ShoppingCart className="w-5 h-5 text-[#10B981]" />, iconBg: 'bg-emerald-50 dark:bg-emerald-500/10', sparkData: sparkOrders, sparkColor: '#10B981' },
        { title: 'Total Products', value: `${activeProducts.length}`, growth: MOCK_ANALYTICS.productsGrowth, icon: <Package className="w-5 h-5 text-[#F59E0B]" />, iconBg: 'bg-amber-50 dark:bg-amber-500/10' },
        { title: 'Customers', value: `${MOCK_ANALYTICS.totalCustomers}`, growth: MOCK_ANALYTICS.customersGrowth, icon: <Users className="w-5 h-5 text-[#EC4899]" />, iconBg: 'bg-pink-50 dark:bg-pink-500/10', sparkData: sparkVisitors, sparkColor: '#EC4899' },
        { title: 'Conversion Rate', value: `${MOCK_ANALYTICS.conversionRate}`, growth: MOCK_ANALYTICS.conversionGrowth, prefix: '%', icon: <TrendingUp className="w-5 h-5 text-[#10B981]" />, iconBg: 'bg-emerald-50 dark:bg-emerald-500/10' },
        { title: 'Pending Orders', value: `${MOCK_ANALYTICS.pendingOrders}`, growth: -5, icon: <Clock className="w-5 h-5 text-[#F59E0B]" />, iconBg: 'bg-amber-50 dark:bg-amber-500/10' },
        { title: 'Low Stock Items', value: `${activeProducts.filter(p => p.stock >= 0 && p.stock <= 5).length}`, growth: -2, icon: <AlertTriangle className="w-5 h-5 text-[#EF4444]" />, iconBg: 'bg-red-50 dark:bg-red-500/10' },
    ];

    return (
        <div className="space-y-8">
            {/* Page title */}
            <div>
                <h1 className="text-[28px] font-black text-gray-900 dark:text-white">Dashboard</h1>
                <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5">Welcome back, Apex Tech Goods — here's your store overview.</p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {KPI_CARDS.map(card => <KpiCard key={card.title} {...card} />)}
            </div>

            {/* Sales Analytics Chart */}
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <h2 className="text-[18px] font-bold text-gray-900 dark:text-white">Sales Analytics</h2>
                        <p className="text-[12px] text-gray-400 mt-0.5">Track revenue, orders, profit & visitors over time</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Metric toggles */}
                        <div className="flex gap-1.5">
                            {CHART_METRICS.map(m => (
                                <button
                                    key={m}
                                    onClick={() => toggleMetric(m)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold transition ${activeMetrics.has(m) ? 'text-white' : 'bg-gray-100 dark:bg-white/8 text-gray-400 hover:text-gray-600'}`}
                                    style={activeMetrics.has(m) ? { backgroundColor: METRIC_COLORS[m] } : {}}
                                >
                                    <span className="capitalize">{m}</span>
                                </button>
                            ))}
                        </div>
                        {/* Date filter */}
                        <div className="flex bg-gray-100 dark:bg-white/8 rounded-xl p-0.5">
                            {DATE_FILTERS.map(f => (
                                <button
                                    key={f}
                                    onClick={() => setDateFilter(f)}
                                    className={`px-3 py-1.5 rounded-lg text-[11.5px] font-semibold transition ${dateFilter === f ? 'bg-white dark:bg-[#1a1d28] text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                        {/* Chart type */}
                        <div className="flex bg-gray-100 dark:bg-white/8 rounded-xl p-0.5">
                            {(['area', 'bar'] as const).map(t => (
                                <button key={t} onClick={() => setChartType(t)}
                                    className={`px-3 py-1.5 rounded-lg text-[11.5px] font-semibold transition capitalize ${chartType === t ? 'bg-white dark:bg-[#1a1d28] text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'}`}>
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        {chartType === 'area' ? (
                            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                <defs>
                                    {CHART_METRICS.map(m => (
                                        <linearGradient key={m} id={`grad-${m}`} x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={METRIC_COLORS[m]} stopOpacity={0.2} />
                                            <stop offset="95%" stopColor={METRIC_COLORS[m]} stopOpacity={0} />
                                        </linearGradient>
                                    ))}
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-100 dark:text-white/5" />
                                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                {CHART_METRICS.filter(m => activeMetrics.has(m)).map(m => (
                                    <Area key={m} type="monotone" dataKey={m} stroke={METRIC_COLORS[m]} strokeWidth={2.5}
                                        fill={`url(#grad-${m})`} dot={false} activeDot={{ r: 5, strokeWidth: 2, fill: METRIC_COLORS[m] }} />
                                ))}
                            </AreaChart>
                        ) : (
                            <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-gray-100 dark:text-white/5" />
                                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                {CHART_METRICS.filter(m => activeMetrics.has(m)).map(m => (
                                    <Bar key={m} dataKey={m} fill={METRIC_COLORS[m]} radius={[4, 4, 0, 0]} maxBarSize={32} />
                                ))}
                            </BarChart>
                        )}
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Orders + Low Stock Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Recent Orders */}
                <div className="xl:col-span-2 bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] dark:border-white/8">
                        <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Recent Orders</h2>
                        <button className="text-[12px] text-[#2563EB] font-semibold hover:underline">View All</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-[#E5E7EB] dark:border-white/5">
                                    {['Order', 'Customer', 'Product', 'Amount', 'Status', 'Payment'].map(h => (
                                        <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-white/4">
                                {MOCK_ORDERS.slice(0, 5).map(order => (
                                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-white/3 transition group">
                                        <td className="px-4 py-3">
                                            <span className="text-[12.5px] font-mono font-semibold text-[#2563EB]">{order.id}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2.5">
                                                <img src={order.customer.avatar} alt="" className="w-7 h-7 rounded-full bg-gray-100" />
                                                <div>
                                                    <p className="text-[12.5px] font-semibold text-gray-800 dark:text-white leading-tight">{order.customer.name}</p>
                                                    <p className="text-[10.5px] text-gray-400">{order.city}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[12.5px] text-gray-600 dark:text-gray-300 max-w-[140px] truncate">{order.product}</td>
                                        <td className="px-4 py-3 text-[12.5px] font-semibold text-gray-800 dark:text-white">₹{order.amount.toLocaleString()}</td>
                                        <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                                        <td className="px-4 py-3"><StatusBadge status={order.paymentStatus} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Low Stock */}
                <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] dark:border-white/8">
                        <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Low Stock Alert</h2>
                        <AlertTriangle className="w-4.5 h-4.5 text-[#F59E0B] animate-pulse" />
                    </div>
                    <div className="divide-y divide-gray-50 dark:divide-white/4">
                        {lowStockList.map(item => {
                            const pct = Math.max(0, Math.min(100, (item.stock / item.threshold) * 100));
                            const critical = item.stock === 0;
                            return (
                                <div key={item.id} className="px-5 py-4 hover:bg-gray-50 dark:hover:bg-white/3 transition">
                                    <div className="flex items-center gap-3 mb-2.5">
                                        <img src={item.image} alt="" className="w-10 h-10 rounded-xl object-cover bg-gray-100" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[12.5px] font-semibold text-gray-800 dark:text-white truncate">{item.name}</p>
                                            <p className={`text-[11px] font-bold mt-0.5 ${critical ? 'text-[#EF4444]' : 'text-[#F59E0B]'}`}>
                                                {critical ? 'OUT OF STOCK' : `${item.stock} left`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-100 dark:bg-white/8 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all ${critical ? 'bg-[#EF4444]' : pct < 40 ? 'bg-[#F59E0B]' : 'bg-[#10B981]'}`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-400 mt-1.5">{item.warehouse}</p>
                                </div>
                            );
                        })}
                    </div>
                    <div className="px-5 py-3 border-t border-[#E5E7EB] dark:border-white/8">
                        <button className="text-[12px] text-[#2563EB] font-semibold hover:underline">Restock All →</button>
                    </div>
                </div>
            </div>

            {/* Top Selling Products */}
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] dark:border-white/8">
                    <h2 className="text-[16px] font-bold text-gray-900 dark:text-white">Top Selling Products</h2>
                    <button className="text-[12px] text-[#2563EB] font-semibold hover:underline">View All Products</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#E5E7EB] dark:border-white/5">
                                {['Product', 'SKU', 'Price', 'Units Sold', 'Revenue', 'Growth', 'Rating', 'Status'].map(h => (
                                    <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-white/4">
                            {topProductsList.map(p => {
                                const prodImg = p.image || (p.images && p.images[0]?.url) || (p.images && typeof p.images[0] === 'string' ? p.images[0] : null) || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600';
                                const prodPrice = Number(p.price) || 0;
                                const prodSales = Number(p.sales) || 0;
                                const prodRating = p.rating || 4.5;
                                const prodGrowth = p.growth || 0;
                                const prodStatus = p.status || (p.stock === 0 ? 'out_of_stock' : p.stock <= 5 ? 'low_stock' : 'active');

                                return (
                                    <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-white/3 transition">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <img src={prodImg} alt="" className="w-10 h-10 rounded-xl object-cover bg-gray-100" />
                                                <p className="text-[12.5px] font-semibold text-gray-800 dark:text-white max-w-[180px] truncate">{p.name}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[11.5px] font-mono text-gray-400">{p.sku}</td>
                                        <td className="px-4 py-3 text-[12.5px] font-semibold text-gray-800 dark:text-white">₹{prodPrice.toLocaleString()}</td>
                                        <td className="px-4 py-3 text-[12.5px] text-gray-600 dark:text-gray-300">{prodSales.toLocaleString()}</td>
                                        <td className="px-4 py-3 text-[12.5px] font-semibold text-gray-800 dark:text-white">₹{(prodPrice * prodSales).toLocaleString()}</td>
                                        <td className="px-4 py-3">
                                            <span className={`text-[12px] font-bold ${prodGrowth >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                                                {prodGrowth >= 0 ? '+' : ''}{prodGrowth}%
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-[12.5px] text-[#F59E0B] font-semibold">⭐ {prodRating}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize
                          ${prodStatus === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                                                    : prodStatus === 'low_stock' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400'
                                                        : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'}`}>
                                                {prodStatus.replace('_', ' ')}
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
