'use client';
import React, { useState, useEffect } from 'react';
import SellerSidebar from './SellerSidebar';
import SellerHeader from './SellerHeader';
import DashboardHome from './DashboardHome';
import ProductsPage from './ProductsPage';
import OrdersPage from './OrdersPage';
import FinancePage from './FinancePage';
import CustomersPage from './CustomersPage';
import AddProductForm from './AddProductForm';
import { MOCK_STORE, MOCK_PRODUCTS, MOCK_ORDERS } from './mockData';
import { API_BASE } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';
import {
    Package, BarChart3, Megaphone, Settings,
    MessageSquare, HeadphonesIcon, FileBarChart2, Boxes
} from 'lucide-react';

interface SellerDashboardProps {
    onNavigate: (page: string) => void;
}

// Placeholder section component
function PlaceholderSection({ title, description, icon }: { title: string; description: string; icon: React.ReactNode }) {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-[26px] font-black text-gray-900 dark:text-white">{title}</h1>
                <p className="text-[13px] text-gray-500 dark:text-gray-400">{description}</p>
            </div>
            <div className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-16 flex flex-col items-center justify-center shadow-sm text-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-[#2563EB] mb-4">
                    {icon}
                </div>
                <h3 className="text-[16px] font-bold text-gray-700 dark:text-gray-200 mb-2">{title} Coming Soon</h3>
                <p className="text-[13px] text-gray-400 max-w-xs">This section is under active development. It will be available in the next release.</p>
            </div>
        </div>
    );
}

export default function SellerDashboard({ onNavigate }: SellerDashboardProps) {
    const [section, setSection] = useState('dashboard');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Dynamic Lists State
    const [products, setProducts] = useState<any[]>(MOCK_PRODUCTS);
    const [orders, setOrders] = useState<any[]>(MOCK_ORDERS);

    const { token, isAuthenticated } = useAuthStore();

    // Fetch products from backend DB if connected
    useEffect(() => {
        if (!isAuthenticated) return;
        const loadProducts = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/v1/products`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const data = await res.json();
                if (res.ok && data.products) {
                    const normalized = data.products.map((p: any) => ({
                        ...p,
                        sales: p.sales !== undefined ? p.sales : Math.floor(Math.random() * 80) + 12,
                        growth: p.growth !== undefined ? p.growth : Math.round((Math.random() * 40) - 5),
                        rating: p.rating || 4.5,
                        views: p.views || Math.floor(Math.random() * 400) + 100,
                        status: p.stock === 0 ? 'out_of_stock' : p.stock <= 5 ? 'low_stock' : 'active',
                    }));

                    setProducts(prev => {
                        const merged = [...normalized];
                        prev.forEach(mockItem => {
                            if (!merged.some(item => (item.name || '').toLowerCase() === (mockItem.name || '').toLowerCase() || item.id === mockItem.id)) {
                                merged.push(mockItem);
                            }
                        });
                        return merged;
                    });
                }
            } catch (e) {
                console.warn('Backend API products fetch failed. Emulating offline catalog.');
            }
        };
        loadProducts();
    }, [token, isAuthenticated]);

    // Handle delete action
    const handleDeleteProduct = async (id: string) => {
        try {
            const res = await fetch(`${API_BASE}/api/v1/products/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (res.ok) {
                setToastMessage('Product deleted successfully!');
            }
        } catch (err) {
            console.warn('API deletion failed. Cleaning fallback sandbox entry.');
        }
        setProducts(prev => prev.filter(p => p.id !== id));
    };

    // Auto-clear toast after 5s
    useEffect(() => {
        if (toastMessage) {
            const t = setTimeout(() => setToastMessage(null), 5000);
            return () => clearTimeout(t);
        }
    }, [toastMessage]);

    // Sync dark mode with HTML class
    useEffect(() => {
        const html = document.documentElement;
        if (darkMode) {
            html.classList.remove('light');
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
            html.classList.add('light');
        }
    }, [darkMode]);

    // Close mobile sidebar on large screens
    useEffect(() => {
        const handler = () => {
            if (window.innerWidth >= 1024) setMobileSidebarOpen(false);
        };
        window.addEventListener('resize', handler);
        return () => window.removeEventListener('resize', handler);
    }, []);

    const handleNavigate = (s: string) => {
        setSection(s);
        setMobileSidebarOpen(false);
    };

    const toggleSidebar = () => {
        if (window.innerWidth < 1024) setMobileSidebarOpen(v => !v);
        else setSidebarCollapsed(v => !v);
    };

    // Render inside SellerDashboard to use state directly
    const renderSection = (currentSection: string) => {
        if (currentSection === 'dashboard') return <DashboardHome products={products} />;
        if (currentSection === 'products-add') {
            return (
                <AddProductForm
                    onBack={() => setSection('products-all')}
                    onSuccess={(msg, newProd) => {
                        if (newProd) {
                            setProducts(prev => {
                                const idx = prev.findIndex(p => p.id === newProd.id);
                                if (idx !== -1) {
                                    const updated = [...prev];
                                    updated[idx] = { ...updated[idx], ...newProd };
                                    return updated;
                                }
                                return [newProd, ...prev];
                            });
                        }
                        setToastMessage(msg);
                        setSection('products-all');
                    }}
                />
            );
        }
        if (currentSection.startsWith('products')) {
            return (
                <ProductsPage
                    onNavigate={handleNavigate}
                    products={products}
                    onDeleteProduct={handleDeleteProduct}
                />
            );
        }
        if (currentSection.startsWith('orders')) return <OrdersPage />;
        if (currentSection.startsWith('finance')) return <FinancePage />;
        if (currentSection === 'customers') return <CustomersPage />;

        if (currentSection.startsWith('inventory')) return (
            <PlaceholderSection title="Inventory" description="Manage stock, warehouses and transfers" icon={<Boxes className="w-8 h-8" />} />
        );
        if (currentSection.startsWith('marketing')) return (
            <PlaceholderSection title="Marketing" description="Coupons, campaigns and ad management" icon={<Megaphone className="w-8 h-8" />} />
        );
        if (currentSection.startsWith('analytics')) return (
            <PlaceholderSection title="Analytics" description="Deep revenue and customer analytics" icon={<BarChart3 className="w-8 h-8" />} />
        );
        if (currentSection === 'reports') return (
            <PlaceholderSection title="Reports" description="Generate and download performance reports" icon={<FileBarChart2 className="w-8 h-8" />} />
        );
        if (currentSection === 'messages') return (
            <PlaceholderSection title="Messages" description="Customer messages and support tickets" icon={<MessageSquare className="w-8 h-8" />} />
        );
        if (currentSection === 'support') return (
            <PlaceholderSection title="Support" description="Get help from VisCart support team" icon={<HeadphonesIcon className="w-8 h-8" />} />
        );
        if (currentSection === 'settings') return (
            <PlaceholderSection title="Settings" description="Store, account and notification settings" icon={<Settings className="w-8 h-8" />} />
        );
        return <DashboardHome products={products} />;
    };

    return (
        <div className={`min-h-screen ${darkMode ? 'dark' : ''} bg-[#F8FAFC] dark:bg-[#0b0e17] font-sans`}
            style={{ fontFamily: "'Inter', 'system-ui', sans-serif" }}>

            {/* Mobile overlay */}
            {mobileSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                    onClick={() => setMobileSidebarOpen(false)}
                />
            )}

            {/* Sidebar — desktop fixed, mobile overlay */}
            <div className={`lg:block ${mobileSidebarOpen ? 'block' : 'hidden'}`}>
                <SellerSidebar
                    activeSection={section}
                    onNavigate={handleNavigate}
                    collapsed={sidebarCollapsed && !mobileSidebarOpen}
                    onClose={() => setMobileSidebarOpen(false)}
                />
            </div>

            {/* Main Content */}
            <div className={`transition-all duration-300 ease-in-out ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
                {/* Header */}
                <SellerHeader
                    onToggleSidebar={toggleSidebar}
                    darkMode={darkMode}
                    onToggleDark={() => setDarkMode(v => !v)}
                    onNavigate={handleNavigate}
                    storeName={MOCK_STORE.name}
                />

                {/* Toast Notification Alert */}
                {toastMessage && (
                    <div className="fixed bottom-24 right-6 lg:bottom-10 lg:left-1/2 lg:-translate-x-1/2 z-[100] animate-fade-in-up">
                        <div className="flex items-center gap-3 bg-[#10B981] hover:bg-emerald-600 px-5 py-3 rounded-2xl text-white shadow-2xl text-[13px] font-bold transition">
                            <span className="text-base">✓</span>
                            <span>{toastMessage}</span>
                            <button onClick={() => setToastMessage(null)} className="ml-2 font-light hover:scale-110">×</button>
                        </div>
                    </div>
                )}

                {/* Page content */}
                <main className="pt-20 pb-10 px-4 sm:px-6 lg:px-8 min-h-screen">
                    {renderSection(section)}
                </main>

                {/* Mobile Bottom Nav */}
                <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white dark:bg-[#0f1117] border-t border-[#E5E7EB] dark:border-white/8 flex items-center justify-around py-2 px-2">
                    {[
                        { id: 'dashboard', label: 'Home', icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> },
                        { id: 'products-all', label: 'Products', icon: <Package className="w-5 h-5" /> },
                        { id: 'orders-all', label: 'Orders', icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 01-8 0" /></svg> },
                        { id: 'customers', label: 'Customers', icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg> },
                        { id: 'finance-wallet', label: 'Finance', icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" /><line x1="12" y1="12" x2="12" y2="16" /><line x1="10" y1="14" x2="14" y2="14" /></svg> },
                    ].map(item => {
                        const active = section === item.id || section.startsWith(item.id.split('-')[0]);
                        return (
                            <button key={item.id} onClick={() => handleNavigate(item.id)}
                                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition ${active ? 'text-[#2563EB]' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}>
                                {item.icon}
                                <span className="text-[10px] font-semibold">{item.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Floating Action Button */}
            <button
                onClick={() => handleNavigate('products-add')}
                className="fixed bottom-20 right-6 lg:bottom-8 lg:right-8 z-20 w-14 h-14 rounded-2xl bg-[#2563EB] hover:bg-blue-700
          shadow-2xl shadow-blue-500/40 flex items-center justify-center text-white transition hover:scale-110 active:scale-95"
                title="Add Product"
            >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
            </button>
        </div>
    );
}
