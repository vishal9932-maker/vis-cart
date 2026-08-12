'use client';
import React, { useState } from 'react';
import {
    LayoutDashboard, Package, Boxes, ShoppingCart, Users, Megaphone,
    BarChart3, Wallet, FileText, MessageSquare, HeadphonesIcon, Settings,
    ChevronDown, ChevronRight, Plus, Tag, Layers, Truck, RefreshCw,
    AlertCircle, Store, X, TrendingUp, Receipt, BadgeDollarSign,
    ClipboardList, Archive, SendHorizontal, CheckCheck, XCircle,
    RotateCcw, Percent, Gift, Radio, Target, DollarSign, Building2,
    ArrowLeftRight, ShieldCheck, FileBarChart2
} from 'lucide-react';

interface SidebarProps {
    activeSection: string;
    onNavigate: (section: string) => void;
    collapsed: boolean;
    onClose?: () => void;
}

interface NavItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    children?: { id: string; label: string; icon: React.ReactNode }[];
}

const NAV_ITEMS: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4.5 h-4.5" /> },
    {
        id: 'products', label: 'Products', icon: <Package className="w-4.5 h-4.5" />,
        children: [
            { id: 'products-all', label: 'All Products', icon: <Package className="w-3.5 h-3.5" /> },
            { id: 'products-add', label: 'Add Product', icon: <Plus className="w-3.5 h-3.5" /> },
            { id: 'products-categories', label: 'Categories', icon: <Layers className="w-3.5 h-3.5" /> },
            { id: 'products-brands', label: 'Brands', icon: <Tag className="w-3.5 h-3.5" /> },
            { id: 'products-bulk', label: 'Bulk Upload', icon: <Archive className="w-3.5 h-3.5" /> },
            { id: 'products-drafts', label: 'Draft Products', icon: <ClipboardList className="w-3.5 h-3.5" /> },
        ]
    },
    {
        id: 'inventory', label: 'Inventory', icon: <Boxes className="w-4.5 h-4.5" />,
        children: [
            { id: 'inventory-stock', label: 'Stock', icon: <Boxes className="w-3.5 h-3.5" /> },
            { id: 'inventory-low', label: 'Low Stock', icon: <AlertCircle className="w-3.5 h-3.5" /> },
            { id: 'inventory-warehouses', label: 'Warehouses', icon: <Building2 className="w-3.5 h-3.5" /> },
            { id: 'inventory-transfers', label: 'Transfers', icon: <ArrowLeftRight className="w-3.5 h-3.5" /> },
        ]
    },
    {
        id: 'orders', label: 'Orders', icon: <ShoppingCart className="w-4.5 h-4.5" />,
        children: [
            { id: 'orders-all', label: 'All Orders', icon: <ShoppingCart className="w-3.5 h-3.5" /> },
            { id: 'orders-pending', label: 'Pending', icon: <ClipboardList className="w-3.5 h-3.5" /> },
            { id: 'orders-processing', label: 'Processing', icon: <RefreshCw className="w-3.5 h-3.5" /> },
            { id: 'orders-packed', label: 'Packed', icon: <Archive className="w-3.5 h-3.5" /> },
            { id: 'orders-shipped', label: 'Shipped', icon: <SendHorizontal className="w-3.5 h-3.5" /> },
            { id: 'orders-delivered', label: 'Delivered', icon: <CheckCheck className="w-3.5 h-3.5" /> },
            { id: 'orders-cancelled', label: 'Cancelled', icon: <XCircle className="w-3.5 h-3.5" /> },
            { id: 'orders-returns', label: 'Returns', icon: <RotateCcw className="w-3.5 h-3.5" /> },
        ]
    },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4.5 h-4.5" /> },
    {
        id: 'marketing', label: 'Marketing', icon: <Megaphone className="w-4.5 h-4.5" />,
        children: [
            { id: 'marketing-coupons', label: 'Coupons', icon: <Percent className="w-3.5 h-3.5" /> },
            { id: 'marketing-discounts', label: 'Discounts', icon: <Gift className="w-3.5 h-3.5" /> },
            { id: 'marketing-campaigns', label: 'Campaigns', icon: <Radio className="w-3.5 h-3.5" /> },
            { id: 'marketing-ads', label: 'Ads', icon: <Target className="w-3.5 h-3.5" /> },
        ]
    },
    {
        id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4.5 h-4.5" />,
        children: [
            { id: 'analytics-revenue', label: 'Revenue', icon: <TrendingUp className="w-3.5 h-3.5" /> },
            { id: 'analytics-sales', label: 'Sales', icon: <BarChart3 className="w-3.5 h-3.5" /> },
            { id: 'analytics-products', label: 'Products', icon: <Package className="w-3.5 h-3.5" /> },
            { id: 'analytics-customers', label: 'Customers', icon: <Users className="w-3.5 h-3.5" /> },
        ]
    },
    {
        id: 'finance', label: 'Finance', icon: <Wallet className="w-4.5 h-4.5" />,
        children: [
            { id: 'finance-wallet', label: 'Wallet', icon: <Wallet className="w-3.5 h-3.5" /> },
            { id: 'finance-payouts', label: 'Payouts', icon: <BadgeDollarSign className="w-3.5 h-3.5" /> },
            { id: 'finance-transactions', label: 'Transactions', icon: <Receipt className="w-3.5 h-3.5" /> },
            { id: 'finance-tax', label: 'Tax', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
        ]
    },
    { id: 'reports', label: 'Reports', icon: <FileBarChart2 className="w-4.5 h-4.5" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-4.5 h-4.5" /> },
    { id: 'support', label: 'Support', icon: <HeadphonesIcon className="w-4.5 h-4.5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4.5 h-4.5" /> },
];

export default function SellerSidebar({ activeSection, onNavigate, collapsed, onClose }: SidebarProps) {
    const [openGroups, setOpenGroups] = useState<Set<string>>(
        new Set(['products', 'orders', 'analytics'])
    );

    const toggleGroup = (id: string) => {
        setOpenGroups(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const isActive = (id: string) =>
        activeSection === id || activeSection.startsWith(id + '-');

    return (
        <aside
            className={`
        fixed top-0 left-0 h-full z-40 flex flex-col
        bg-white dark:bg-[#0f1117] border-r border-[#E5E7EB] dark:border-white/5
        transition-all duration-300 ease-in-out overflow-hidden
        ${collapsed ? 'w-0 lg:w-16' : 'w-64'}
        shadow-xl
      `}
        >
            {/* Logo */}
            <div className="flex items-center justify-between h-16 px-4 border-b border-[#E5E7EB] dark:border-white/5 shrink-0">
                {!collapsed && (
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center shadow-lg">
                            <Store className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <span className="text-sm font-black tracking-tight text-[#2563EB]">VisCart</span>
                            <span className="text-[9px] block text-gray-400 font-medium tracking-widest uppercase -mt-0.5">Seller Central</span>
                        </div>
                    </div>
                )}
                {collapsed && (
                    <div className="mx-auto w-8 h-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center shadow-lg">
                        <Store className="w-4 h-4 text-white" />
                    </div>
                )}
                {onClose && (
                    <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600 dark:hover:text-white">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 scrollbar-thin">
                {NAV_ITEMS.map(item => (
                    <div key={item.id}>
                        {item.children ? (
                            <>
                                <button
                                    onClick={() => {
                                        if (collapsed) { onNavigate(item.children![0].id); return; }
                                        toggleGroup(item.id);
                                    }}
                                    className={`
                    w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold
                    transition-all duration-150 group select-none
                    ${isActive(item.id)
                                            ? 'bg-blue-50 dark:bg-blue-500/10 text-[#2563EB]'
                                            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-800 dark:hover:text-white'
                                        }
                  `}
                                >
                                    <span className={`shrink-0 ${isActive(item.id) ? 'text-[#2563EB]' : ''}`}>{item.icon}</span>
                                    {!collapsed && (
                                        <>
                                            <span className="flex-1 text-left">{item.label}</span>
                                            {openGroups.has(item.id)
                                                ? <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                                                : <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                                            }
                                        </>
                                    )}
                                </button>
                                {!collapsed && openGroups.has(item.id) && (
                                    <div className="mt-0.5 ml-3 pl-4 border-l border-gray-200 dark:border-white/8 space-y-0.5">
                                        {item.children.map(child => (
                                            <button
                                                key={child.id}
                                                onClick={() => onNavigate(child.id)}
                                                className={`
                          w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[12.5px]
                          transition-all duration-150 select-none
                          ${activeSection === child.id
                                                        ? 'bg-blue-50 dark:bg-blue-500/10 text-[#2563EB] font-semibold'
                                                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-700 dark:hover:text-white font-medium'
                                                    }
                        `}
                                            >
                                                <span className="shrink-0">{child.icon}</span>
                                                {child.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <button
                                onClick={() => onNavigate(item.id)}
                                className={`
                  w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold
                  transition-all duration-150 select-none
                  ${activeSection === item.id
                                        ? 'bg-blue-50 dark:bg-blue-500/10 text-[#2563EB]'
                                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-800 dark:hover:text-white'
                                    }
                `}
                            >
                                <span className={`shrink-0 ${activeSection === item.id ? 'text-[#2563EB]' : ''}`}>{item.icon}</span>
                                {!collapsed && <span>{item.label}</span>}
                            </button>
                        )}
                    </div>
                ))}
            </nav>

            {/* Store Badge */}
            {!collapsed && (
                <div className="p-3 border-t border-[#E5E7EB] dark:border-white/5 shrink-0">
                    <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/8">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-[#7C3AED] flex items-center justify-center shrink-0">
                            <Store className="w-4 h-4 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-[12px] font-bold text-gray-800 dark:text-white truncate">Apex Tech Goods</p>
                            <p className="text-[10px] text-gray-400 truncate">Pro Seller · Verified ✓</p>
                        </div>
                    </div>
                </div>
            )}
        </aside>
    );
}
