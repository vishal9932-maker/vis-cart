'use client';

import React, { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
const Header = dynamic(() => import('../components/Header'), { ssr: false });
import Landing from '../components/Landing';
import Auth from '../components/Auth';
import CartPage from '../components/CartPage';
import CheckoutPage from '../components/CheckoutPage';
import ProductDetails from '../components/ProductDetails';
import AIShoppingAssistant from '../components/AIShoppingAssistant';
import OrderHistory from '../components/OrderHistory';
import MerchantDashboard from '../components/MerchantDashboard';
import AdminDashboard from '../components/AdminDashboard';
import MiniCart from '../components/MiniCart';
import CompareProducts from '../components/CompareProducts';
import OrderTracking from '../components/OrderTracking';
import ProductCard from '../components/ProductCard';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

export default function App() {
  const { user, isAuthenticated, hydrateFromStorage: hydrateAuth } = useAuthStore();
  const { hydrateFromStorage: hydrateCart, addItem } = useCartStore();
  const [currentPage, setCurrentPage] = useState('home');
  const [compareList, setCompareList] = useState<any[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [showOrderTrack, setShowOrderTrack] = useState<any>(null);
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);

  useEffect(() => {
    hydrateAuth();
    hydrateCart();
    const saved = localStorage.getItem('viscart_wishlist');
    if (saved) setWishlistItems(JSON.parse(saved));
  }, []);

  const handleNavigate = useCallback((page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = useCallback((product: any) => {
    addItem({
      productId: product.id,
      variantId: null,
      name: product.name,
      price: product.price,
      image: product.images?.[0]?.url || '',
      sku: product.sku || '',
      storeId: product.store?.id,
    });
  }, [addItem]);

  const handleToggleWishlist = useCallback((product: any) => {
    setWishlistItems(prev => {
      const exists = prev.includes(product.id);
      const updated = exists ? prev.filter(id => id !== product.id) : [...prev, product.id];
      localStorage.setItem('viscart_wishlist', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleAddCompare = useCallback((product: any) => {
    setCompareList(prev => {
      if (prev.find(p => p.id === product.id)) return prev;
      if (prev.length >= 3) return prev;
      return [...prev, product];
    });
    setShowCompare(true);
  }, []);

  const renderActivePage = () => {
    if (currentPage === 'home' || currentPage.startsWith('search')) {
      return (
        <Landing
          onNavigate={handleNavigate}
          currentRoute={currentPage}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          onAddCompare={handleAddCompare}
          wishlistItems={wishlistItems}
        />
      );
    }
    if (currentPage === 'auth') return <Auth onNavigate={handleNavigate} />;
    if (currentPage === 'cart') return <CartPage onNavigate={handleNavigate} />;
    if (currentPage === 'checkout') return <CheckoutPage onNavigate={handleNavigate} />;
    if (currentPage.startsWith('product/')) {
      const slug = currentPage.split('/')[1] || '';
      return (
        <ProductDetails
          productSlug={slug}
          onNavigate={handleNavigate}
        />
      );
    }
    if (currentPage === 'ai-assistant') return <AIShoppingAssistant onNavigate={handleNavigate} />;
    if (currentPage === 'orders') return <OrderHistory onNavigate={handleNavigate} onTrackOrder={setShowOrderTrack} />;

    if (currentPage === 'dashboard') {
      if (user?.role === 'SELLER') return <MerchantDashboard onNavigate={handleNavigate} />;
      if (user?.role === 'SUPERADMIN' || user?.role === 'ADMIN') return <AdminDashboard onNavigate={handleNavigate} />;
      return (
        <div className="flex-1 w-full bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center py-20 text-center">
          <div className="glass-panel p-8 rounded-3xl border border-white/10 max-w-md space-y-4">
            <h2 className="text-xl font-bold">Welcome, {user?.firstName || 'User'}!</h2>
            <p className="text-xs text-zinc-400 font-light">NovaCart Customer Account</p>
            <div className="grid grid-cols-2 gap-3 pt-4">
              <button onClick={() => handleNavigate('home')} className="px-4 py-2 border border-white/10 hover:bg-zinc-800 text-xs font-bold rounded-xl transition">Browse Shop</button>
              <button onClick={() => handleNavigate('orders')} className="px-4 py-2 bg-gradient-pink-purple text-xs font-bold rounded-xl text-white transition">Track Orders</button>
            </div>
          </div>
        </div>
      );
    }
    return <Landing onNavigate={handleNavigate} currentRoute="" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <Header onNavigate={handleNavigate} currentPage={currentPage} />
      <MiniCart onNavigate={handleNavigate} />

      <main className="flex-1 flex flex-col">
        {renderActivePage()}
      </main>

      {showCompare && compareList.length > 0 && (
        <CompareProducts
          products={compareList}
          onRemove={(id) => setCompareList(prev => prev.filter(p => p.id !== id))}
          onClose={() => setShowCompare(false)}
          onNavigate={handleNavigate}
        />
      )}

      {showOrderTrack && (
        <OrderTracking
          order={showOrderTrack}
          onClose={() => setShowOrderTrack(null)}
        />
      )}

      {compareList.length > 0 && !showCompare && (
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setShowCompare(true)}
            className="bg-gradient-to-r from-violet-600 to-pink-600 text-white px-5 py-3 rounded-full shadow-xl hover:opacity-90 transition flex items-center gap-2 text-xs font-bold"
          >
            <span>Compare ({compareList.length})</span>
          </button>
        </div>
      )}

      <footer className="bg-zinc-950 border-t border-white/5 py-10 relative overflow-hidden">
        <div className="absolute bottom-0 right-[40%] w-[20%] h-[30px] rounded-full bg-violet-500/10 blur-xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="space-y-3">
            <h3 className="text-sm font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500">NOVACART</h3>
            <p className="text-[10px] text-zinc-500 leading-relaxed font-light">
              Premium AI-powered multi-vendor marketplace. Shop smart with personalized recommendations, voice search, and instant checkout.
            </p>
          </div>
          <div className="flex flex-col space-y-2 text-xxs font-bold text-zinc-500">
            <h4 className="text-xs uppercase text-zinc-350 tracking-wider">Quick Links</h4>
            <button suppressHydrationWarning onClick={() => handleNavigate('home')} className="hover:text-white transition w-fit mx-auto sm:mx-0">Home</button>
            <button suppressHydrationWarning onClick={() => handleNavigate('search?category=electronics')} className="hover:text-white transition w-fit mx-auto sm:mx-0">Electronics</button>
            <button suppressHydrationWarning onClick={() => handleNavigate('search?promo=deals')} className="hover:text-white transition w-fit mx-auto sm:mx-0">Today's Deals</button>
            <button suppressHydrationWarning onClick={() => handleNavigate('ai-assistant')} className="hover:text-white transition w-fit mx-auto sm:mx-0">AI Assistant</button>
          </div>
          <div className="flex flex-col space-y-2 text-xxs font-bold text-zinc-500">
            <h4 className="text-xs uppercase text-zinc-350 tracking-wider">Support</h4>
            <button suppressHydrationWarning onClick={() => handleNavigate('orders')} className="hover:text-white transition w-fit mx-auto sm:mx-0">Track Order</button>
            <button suppressHydrationWarning onClick={() => handleNavigate('ai-assistant')} className="hover:text-white text-violet-400 transition w-fit mx-auto sm:mx-0 font-extrabold">Ask AI Chatbot</button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/5 mt-8 pt-4 flex flex-col sm:flex-row justify-between text-[10px] text-zinc-500 gap-4 text-center">
          <p>&copy; {new Date().getFullYear()} NovaCart Technologies. All rights reserved.</p>
          <div className="flex gap-4 justify-center">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
