'use client';
import React, { useState } from 'react';
import {
    Search, Filter, Plus, Edit2, Trash2, Eye, MoreHorizontal,
    ChevronLeft, ChevronRight, ArrowUpDown, Download, Upload,
    Package, AlertTriangle, CheckCircle, XCircle
} from 'lucide-react';
import { MOCK_PRODUCTS } from './mockData';

interface ProductsPageProps {
    onNavigate: (section: string) => void;
    products?: any[];
    onDeleteProduct?: (id: string) => void;
}

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
    active: { label: 'Active', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' },
    low_stock: { label: 'Low Stock', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400' },
    out_of_stock: { label: 'Out of Stock', cls: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400' },
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-500 dark:bg-white/8 dark:text-gray-400' },
};

const CATEGORIES = ['All', 'Mobiles', 'Laptops', 'Audio', 'Wearables', 'Cameras', 'Accessories'];

export default function ProductsPage({ onNavigate, products, onDeleteProduct }: ProductsPageProps) {
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [page, setPage] = useState(1);
    const [sortBy, setSortBy] = useState<string>('sales');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
    const PER_PAGE = 8;

    const activeProducts = products || MOCK_PRODUCTS;

    const filtered = activeProducts
        .filter(p => {
            const nameLower = (p.name || '').toLowerCase();
            const skuLower = (p.sku || '').toLowerCase();
            const matchSearch = nameLower.includes(search.toLowerCase()) || skuLower.includes(search.toLowerCase());

            const catName = typeof p.category === 'string'
                ? p.category
                : (p.category?.name || 'Mobiles');
            const matchCat = category === 'All' || catName.toLowerCase() === category.toLowerCase();

            const status = p.status || (!p.isActive ? 'draft' : p.stock === 0 ? 'out_of_stock' : p.stock <= 5 ? 'low_stock' : 'active');
            const matchStatus = statusFilter === 'All' || status === statusFilter.toLowerCase().replace(' ', '_');

            return matchSearch && matchCat && matchStatus;
        })
        .sort((a, b) => {
            const dir = sortDir === 'desc' ? -1 : 1;
            const aPrice = Number(a.price) || 0;
            const bPrice = Number(b.price) || 0;
            const aStock = Number(a.stock) || 0;
            const bStock = Number(b.stock) || 0;
            const aSales = Number(a.sales) || 0;
            const bSales = Number(b.sales) || 0;

            if (sortBy === 'price') return dir * (aPrice - bPrice);
            if (sortBy === 'stock') return dir * (aStock - bStock);
            if (sortBy === 'sales') return dir * (aSales - bSales);
            return 0;
        });

    const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
    const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    const toggleSelect = (id: string) => {
        setSelected(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };
    const toggleAll = () =>
        selected.size === paged.length ? setSelected(new Set()) : setSelected(new Set(paged.map(p => p.id)));

    const toggleSort = (col: string) => {
        if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortBy(col); setSortDir('desc'); }
    };

    // Stats row
    const stats = [
        { label: 'Total Products', val: activeProducts.length, icon: <Package className="w-4 h-4" />, color: 'text-blue-600' },
        { label: 'Active', val: activeProducts.filter(p => (p.status || (p.stock === 0 ? 'out_of_stock' : p.stock <= 5 ? 'low_stock' : 'active')) === 'active').length, icon: <CheckCircle className="w-4 h-4" />, color: 'text-emerald-600' },
        { label: 'Low Stock', val: activeProducts.filter(p => p.stock > 0 && p.stock <= 5).length, icon: <AlertTriangle className="w-4 h-4" />, color: 'text-amber-600' },
        { label: 'Out of Stock', val: activeProducts.filter(p => p.stock === 0).length, icon: <XCircle className="w-4 h-4" />, color: 'text-red-600' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-[26px] font-black text-gray-900 dark:text-white">Products</h1>
                    <p className="text-[13px] text-gray-500 dark:text-gray-400">Manage your product catalog, pricing, and inventory</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 text-[13px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <Upload className="w-4 h-4" /> Bulk Upload
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 text-[13px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition">
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <button
                        onClick={() => onNavigate('products-add')}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-[13px] font-semibold shadow-lg shadow-blue-500/25 transition">
                        <Plus className="w-4 h-4" /> Add Product
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map(s => (
                    <div key={s.label} className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
                        <span className={s.color}>{s.icon}</span>
                        <div>
                            <p className="text-[22px] font-black text-gray-900 dark:text-white">{s.val}</p>
                            <p className="text-[11px] text-gray-400">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Table Card */}
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl shadow-sm overflow-hidden">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3 px-5 py-4 border-b border-[#E5E7EB] dark:border-white/8">
                    <div className="relative flex-1 max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search products or SKU..."
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-700 dark:text-gray-200 placeholder-gray-400 outline-none focus:border-blue-400 transition"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map(c => (
                            <button key={c} onClick={() => setCategory(c)}
                                className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold transition ${category === c ? 'bg-[#2563EB] text-white' : 'bg-gray-100 dark:bg-white/8 text-gray-500 dark:text-gray-400 hover:text-gray-800'}`}>
                                {c}
                            </button>
                        ))}
                    </div>
                    {selected.size > 0 && (
                        <div className="flex items-center gap-2 ml-auto">
                            <span className="text-[12px] text-gray-500">{selected.size} selected</span>
                            <button className="px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-[12px] font-semibold hover:bg-red-100 transition">
                                Delete Selected
                            </button>
                        </div>
                    )}
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#E5E7EB] dark:border-white/5 bg-gray-50/50 dark:bg-white/2">
                                <th className="px-4 py-3 w-10">
                                    <input type="checkbox"
                                        checked={selected.size === paged.length && paged.length > 0}
                                        onChange={toggleAll}
                                        className="rounded border-gray-300 accent-[#2563EB] cursor-pointer" />
                                </th>
                                <th className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Product</th>
                                <th className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">SKU</th>
                                <th className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Category</th>
                                <th className="px-4 py-3 text-left">
                                    <button onClick={() => toggleSort('price')} className="flex items-center gap-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600">
                                        Price <ArrowUpDown className="w-3 h-3" />
                                    </button>
                                </th>
                                <th className="px-4 py-3 text-left">
                                    <button onClick={() => toggleSort('stock')} className="flex items-center gap-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600">
                                        Stock <ArrowUpDown className="w-3 h-3" />
                                    </button>
                                </th>
                                <th className="px-4 py-3 text-left">
                                    <button onClick={() => toggleSort('sales')} className="flex items-center gap-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600">
                                        Sales <ArrowUpDown className="w-3 h-3" />
                                    </button>
                                </th>
                                <th className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="text-left px-4 py-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-white/4">
                            {paged.map(p => {
                                const prodImg = p.image || (p.images && p.images[0]?.url) || (p.images && typeof p.images[0] === 'string' ? p.images[0] : null) || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600';
                                const prodCatName = typeof p.category === 'string' ? p.category : (p.category?.name || 'Mobiles');
                                const prodPrice = Number(p.price) || 0;
                                const prodMrp = Number(p.mrp || p.compareAtPrice) || Math.round(prodPrice * 1.25);
                                const prodStatus = p.status || (!p.isActive ? 'draft' : p.stock === 0 ? 'out_of_stock' : p.stock <= 5 ? 'low_stock' : 'active');
                                const prodSales = p.sales || 0;
                                const prodGrowth = p.growth || 0;

                                return (
                                    <tr key={p.id} className={`hover:bg-gray-50 dark:hover:bg-white/3 transition ${selected.has(p.id) ? 'bg-blue-50/40 dark:bg-blue-500/5' : ''}`}>
                                        <td className="px-4 py-3">
                                            <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleSelect(p.id)}
                                                className="rounded border-gray-300 accent-[#2563EB] cursor-pointer" />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <img src={prodImg} alt="" className="w-11 h-11 rounded-xl object-cover bg-gray-100" />
                                                <div>
                                                    <p className="text-[13px] font-semibold text-gray-800 dark:text-white max-w-[180px] truncate">{p.name}</p>
                                                    <p className="text-[11px] text-gray-400">⭐ {p.rating || 4.5} · {(p.views || 0).toLocaleString()} views</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[11.5px] font-mono text-gray-400">{p.sku}</td>
                                        <td className="px-4 py-3">
                                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400">{prodCatName}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="text-[13px] font-semibold text-gray-800 dark:text-white">₹{prodPrice.toLocaleString()}</p>
                                                <p className="text-[10px] text-gray-400 line-through">₹{prodMrp.toLocaleString()}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-[13px] font-bold ${p.stock === 0 ? 'text-[#EF4444]' : p.stock <= 5 ? 'text-[#F59E0B]' : 'text-gray-700 dark:text-gray-300'}`}>
                                                {p.stock === 0 ? 'Out' : p.stock}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="text-[13px] font-semibold text-gray-800 dark:text-white">{prodSales}</p>
                                                <p className={`text-[11px] font-semibold ${prodGrowth >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'}`}>
                                                    {prodGrowth >= 0 ? '+' : ''}{prodGrowth}%
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${STATUS_CFG[prodStatus]?.cls}`}>
                                                {STATUS_CFG[prodStatus]?.label || 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5">
                                                <button className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-500/10 text-gray-400 hover:text-[#2563EB] transition">
                                                    <Eye className="w-3.5 h-3.5" />
                                                </button>
                                                <button className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-gray-400 hover:text-violet-600 transition">
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={() => onDeleteProduct && onDeleteProduct(p.id)}
                                                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 hover:text-red-500 transition"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {paged.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="text-center py-16 text-gray-400 text-[13px]">
                                        No products found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-5 py-3 border-t border-[#E5E7EB] dark:border-white/8">
                    <p className="text-[12px] text-gray-400">
                        Showing {Math.min((page - 1) * PER_PAGE + 1, filtered.length)}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} products
                    </p>
                    <div className="flex items-center gap-1.5">
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-white/10 text-gray-400 hover:text-gray-600 disabled:opacity-40 transition">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                            <button key={n} onClick={() => setPage(n)}
                                className={`w-8 h-8 rounded-lg text-[12.5px] font-semibold transition ${page === n ? 'bg-[#2563EB] text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/8'}`}>
                                {n}
                            </button>
                        ))}
                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                            className="p-1.5 rounded-lg border border-[#E5E7EB] dark:border-white/10 text-gray-400 hover:text-gray-600 disabled:opacity-40 transition">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
