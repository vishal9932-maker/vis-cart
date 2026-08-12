'use client';

import React, { useState, useEffect, useRef } from 'react';
import { API_BASE } from '../lib/api';
import SearchAutocomplete from './SearchAutocomplete';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import {
    ShoppingBag,
    User as UserIcon,
    LogOut,
    Search,
    Store,
    Activity,
    ShieldAlert,
    ChevronDown,
    Menu,
    X,
    MapPin,
    Heart,
    Bell,
    Sparkles,
    Sun,
    Moon,
    Globe,
    Mic,
    Camera,
    Trash2,
    History,
    TrendingUp,
    CheckCircle2
} from 'lucide-react';

interface HeaderProps {
    onNavigate: (page: string) => void;
    currentPage: string;
}

export default function Header({ onNavigate, currentPage }: HeaderProps) {
    const { user, isAuthenticated, logout, token } = useAuthStore();
    const { items } = useCartStore();
    const [isMounted, setIsMounted] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
    const [langOpen, setLangOpen] = useState(false);
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(true);

    // Mount guard — prevents SSR/client hydration mismatch for auth-dependent UI
    useEffect(() => { setIsMounted(true); }, []);

    const [locationPopupStage, setLocationPopupStage] = useState<'permission' | 'pincode' | 'none'>('none');
    const [isLocating, setIsLocating] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [statusToast, setStatusToast] = useState<string | null>(null);
    const [deliveryLocation, setDeliveryLocation] = useState('Namakkal 637001');
    const [pincodeInput, setPincodeInput] = useState('');

    useEffect(() => {
        const savedTheme = localStorage.getItem('nova-theme');
        if (savedTheme === 'light') {
            setIsDarkMode(false);
            document.documentElement.classList.add('light');
        } else {
            setIsDarkMode(true);
            document.documentElement.classList.remove('light');
        }

        // Check cache or open popup on first visit
        const savedLocation = localStorage.getItem('viscart_location');
        const notNowSession = sessionStorage.getItem('viscart_location_not_now');
        if (savedLocation) {
            try {
                const parsed = JSON.parse(savedLocation);
                setDeliveryLocation(parsed.city ? `${parsed.city} ${parsed.postalCode || ''}` : parsed.postalCode || 'Namakkal 637001');
            } catch (e) {
                setDeliveryLocation(savedLocation);
            }
        } else if (!notNowSession) {
            setLocationPopupStage('permission');
        }
    }, []);

    useEffect(() => {
        // Only fetch after mount (isMounted) to ensure auth is hydrated from storage first
        if (!isMounted) return;
        const fetchLocationFromDatabase = async () => {
            if (isAuthenticated && token) {
                try {
                    const res = await fetch(`${API_BASE}/api/v1/locations`, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    const data = await res.json();
                    if (res.ok && data.location) {
                        const loc = data.location;
                        localStorage.setItem('viscart_location', JSON.stringify(loc));
                        setDeliveryLocation(`${loc.city} ${loc.postalCode || ''}`);
                    }
                } catch (err) {
                    // Backend may be offline — silently ignore, local fallback in effect above
                    console.warn('Location sync skipped: backend unreachable.');
                }
            }
        };
        fetchLocationFromDatabase();
    }, [isMounted, isAuthenticated, token]);

    const showToast = (msg: string) => {
        setStatusToast(msg);
        setTimeout(() => setStatusToast(null), 4000);
    };

    const handleSaveLocationData = async (locData: {
        city: string;
        state: string;
        district: string;
        country: string;
        postalCode: string;
        fullAddress: string;
        latitude?: number;
        longitude?: number;
    }) => {
        localStorage.setItem('viscart_location', JSON.stringify(locData));
        setDeliveryLocation(`${locData.city} ${locData.postalCode || ''}`);

        if (isAuthenticated && token) {
            try {
                await fetch(`${API_BASE}/api/v1/locations`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(locData)
                });
            } catch (err) {
                console.error('Failed to sync location to backend database', err);
            }
        }

        setLocationPopupStage('none');
        showToast('Location updated successfully.');
    };

    const handleRequestLocation = () => {
        setIsLocating(true);
        setLocationError(null);

        if (!navigator.geolocation) {
            handleIPFallback("Approximate location detected.");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`);
                    if (response.ok) {
                        const data = await response.json();
                        const address = data.address || {};
                        const city = address.city || address.town || address.village || address.suburb || 'Local Area';
                        const state = address.state || '';
                        const district = address.state_district || address.county || '';
                        const country = address.country || '';
                        const postalCode = address.postcode || '';
                        const fullAddress = data.display_name || '';

                        await handleSaveLocationData({
                            city,
                            state,
                            district,
                            country,
                            postalCode,
                            fullAddress,
                            latitude,
                            longitude
                        });
                        setIsLocating(false);
                    } else {
                        throw new Error('Reverse geocode request failed');
                    }
                } catch (err) {
                    await handleIPFallback("Approximate location detected.");
                }
            },
            async (error) => {
                setIsLocating(false);
                if (error.code === error.PERMISSION_DENIED) {
                    setLocationError("Location permission was denied. Please enter your pincode manually.");
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    await handleIPFallback("Approximate location detected.");
                } else {
                    setLocationError("Location detection timed out or failed. Please enter your pincode manually.");
                }
            },
            { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
        );
    };

    const handleIPFallback = async (successMsg: string) => {
        setIsLocating(true);
        try {
            const response = await fetch('https://ipapi.co/json/');
            if (response.ok) {
                const data = await response.json();
                const locData = {
                    city: data.city || 'Chennai',
                    state: data.region || 'Tamil Nadu',
                    district: data.city || '',
                    country: data.country_name || 'India',
                    postalCode: data.postal || '600001',
                    fullAddress: `${data.city || 'Chennai'}, ${data.region || 'Tamil Nadu'}, ${data.country_name || 'India'}`
                };
                await handleSaveLocationData(locData);
                showToast(successMsg);
            } else {
                throw new Error('IP API response failed');
            }
        } catch (err) {
            const defaultLoc = {
                city: 'Namakkal',
                state: 'Tamil Nadu',
                district: 'Namakkal',
                country: 'India',
                postalCode: '637001',
                fullAddress: 'Namakkal, Tamil Nadu, India'
            };
            await handleSaveLocationData(defaultLoc);
            showToast(successMsg);
        }
        setIsLocating(false);
    };

    const toggleTheme = () => {
        const newValue = !isDarkMode;
        setIsDarkMode(newValue);
        if (newValue) {
            document.documentElement.classList.remove('light');
            localStorage.setItem('nova-theme', 'dark');
        } else {
            document.documentElement.classList.add('light');
            localStorage.setItem('nova-theme', 'light');
        }
    };

    const [isListening, setIsListening] = useState(false);
    const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
    const [activeCurrency, setActiveCurrency] = useState('INR');
    const [currencyOpen, setCurrencyOpen] = useState(false);

    // Fetch notifications
    useEffect(() => {
        if (isAuthenticated && token) {
            fetch(`${API_BASE}/api/v1/notifications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }).then(r => r.json()).then(data => {
                if (data.status === 'success') {
                    setNotifications(data.notifications || []);
                    setUnreadCount(data.unreadCount || 0);
                }
            }).catch(() => {
                setNotifications([
                    { id: 'n1', title: 'Order Dispatched', message: 'Your shipment for Sony XM5 has left the Warehouse.', type: 'ORDER', isRead: false, createdAt: new Date().toISOString() },
                    { id: 'n2', title: 'Premium Coupon', message: 'Earned 10% cash discount code: VISCART10', type: 'PROMO', isRead: false, createdAt: new Date().toISOString() },
                ]);
                setUnreadCount(2);
            });
        }
    }, [isAuthenticated, token]);

    const handleMarkAllRead = async () => {
        if (!token) return;
        try {
            await fetch(`${API_BASE}/api/v1/notifications/mark-all-read`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch { }
    };

    const handleDeleteNotification = async (id: string) => {
        if (!token) return;
        try {
            await fetch(`${API_BASE}/api/v1/notifications/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setNotifications(prev => prev.filter(n => n.id !== id));
            const remainingUnread = notifications.filter(n => n.id !== id && !n.isRead).length;
            setUnreadCount(remainingUnread);
        } catch { }
    };

    // Fetch wishlist
    const fetchWishlist = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${API_BASE}/api/v1/wishlist`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.status === 'success') {
                setWishlisted(data.items.map((i: any) => i.productId));
            }
        } catch { }
    };

    useEffect(() => {
        fetchWishlist();
    }, [token]);

    const handleToggleWishlist = async () => {
        if (!isAuthenticated) {
            onNavigate('auth');
            return;
        }
        // Use first product as a demo toggle
        const demoProductId = 'prod-iphone15';
        try {
            const res = await fetch(`${API_BASE}/api/v1/wishlist/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.status === 'success') {
                if (data.wishlisted) {
                    setWishlisted(prev => [...prev, demoProductId]);
                    setWishlistToast('Added to wishlist');
                } else {
                    setWishlisted(prev => prev.filter(id => id !== demoProductId));
                    setWishlistToast('Removed from wishlist');
                }
                setTimeout(() => setWishlistToast(null), 2500);
            }
        } catch {
            setWishlistToast('Please log in to use wishlist');
            setTimeout(() => setWishlistToast(null), 2500);
        }
    };
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [wishlisted, setWishlisted] = useState<string[]>([]);
    const [wishlistToast, setWishlistToast] = useState<string | null>(null);

    // Guard with isMounted: server always renders 0; real count shown only after client hydration
    const cartItemsCount = isMounted ? items.reduce((count, item) => count + item.quantity, 0) : 0;

    const handleVoiceSearchStart = () => {
        setIsListening(true);
        // Simulate speech to text loop
        setTimeout(() => {
            const result = 'Sony WH-1050XM6 Wireless';
            setIsListening(false);
            onNavigate(`search?q=${encodeURIComponent(result)}`);
        }, 2200);
    };

    const handleImageSearchStart = () => {
        setIsAnalyzingImage(true);
        // Simulate local image analyzer model
        setTimeout(() => {
            const result = 'iPhone 15 Pro Max (Titanium)';
            setIsAnalyzingImage(false);
            onNavigate(`search?q=${encodeURIComponent(result)}`);
        }, 2000);
    };

    const getDashboardLabel = () => {
        if (!user) return '';
        if (user.role === 'SUPERADMIN' || user.role === 'ADMIN') return 'Admin Portal';
        if (user.role === 'SELLER') return 'Seller Dashboard';
        return 'Customer Panel';
    };

    return (
        <header className="sticky top-0 z-50 w-full bg-[#111111] border-b border-zinc-800 text-zinc-100 shadow-md">

            {/* Top Bar / Navigation Branding & Inputs */}
            <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-4">

                {/* Logo & Location */}
                <div className="flex items-center space-x-6 shrink-0">
                    <button
                        onClick={() => onNavigate('home')}
                        className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500 focus:outline-none cursor-pointer"
                    >
                        <span>VISCART</span>
                    </button>

                    {/* Delivery Location Finder (Amazon Style) */}
                    <div
                        onClick={() => { setLocationPopupStage('permission'); setLocationError(null); setPincodeInput(''); }}
                        className="hidden xl:flex items-center space-x-2 text-zinc-400 hover:text-white transition duration-200 cursor-pointer py-1 px-2 rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800"
                    >
                        <MapPin className="w-5 h-5 text-pink-500 animate-bounce" />
                        <div className="text-[11px] leading-tight">
                            <span className="block text-zinc-200 font-bold">📍 Delivering to</span>
                            <span className="block font-bold text-zinc-400">{deliveryLocation}</span>
                        </div>
                    </div>
                </div>

                {/* Highly Functional Unified Search Bar (Amazon/Flipkart Density) */}
                <div className="hidden md:flex flex-1 max-w-3xl">
                    <SearchAutocomplete
                        onNavigate={onNavigate}
                        currentRoute={currentPage}
                        onVoiceSearchStart={handleVoiceSearchStart}
                        onImageSearchStart={handleImageSearchStart}
                    />
                </div>

                {/* Rightmost Shortcuts & Interactions */}
                <div className="flex items-center space-x-4 lg:space-x-5 shrink-0">

                    {/* Dark/Light mode selector */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition cursor-pointer"
                        title="Toggle theme (Aesthetic Mode)"
                    >
                        {isDarkMode ? <Moon className="w-4.5 h-4.5 text-pink-500 animate-pulse" /> : <Sun className="w-4.5 h-4.5 text-violet-400 animate-pulse" />}
                    </button>

                    {/* Language selector dropdown */}
                    <div className="relative hidden lg:block">
                        <button
                            onClick={() => setLangOpen(!langOpen)}
                            className="flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-white font-bold py-2 px-2.5 rounded-lg hover:bg-zinc-900 transition cursor-pointer"
                        >
                            <Globe className="w-4 h-4 text-violet-500" />
                            <span>EN</span>
                            <ChevronDown className="w-3 h-3" />
                        </button>
                        {langOpen && (
                            <div className="absolute right-0 mt-2 w-32 bg-[#111111] border border-zinc-800 rounded-lg p-1.5 shadow-2xl z-50">
                                <button onClick={() => { setLangOpen(false); setStatusToast('Language set to English'); setTimeout(() => setStatusToast(null), 2000); }} className="w-full text-left px-3.5 py-1.5 text-xxs font-bold text-violet-400 block hover:bg-zinc-800 rounded">EN (English)</button>
                                <button onClick={() => { setLangOpen(false); setStatusToast('Language set to Hindi (हिंदी)'); setTimeout(() => setStatusToast(null), 2000); }} className="w-full text-left px-3.5 py-1.5 text-xxs text-zinc-400 block hover:bg-zinc-800 rounded">IN (Hindi)</button>
                            </div>
                        )}
                    </div>

                    {/* Currency Selector (INR/USD Switcher) */}
                    <div className="relative hidden lg:block">
                        <button
                            onClick={() => setCurrencyOpen(!currencyOpen)}
                            className="flex items-center space-x-1.5 text-xs text-zinc-400 hover:text-white font-bold py-2 px-2.5 rounded-lg hover:bg-zinc-900 transition cursor-pointer"
                        >
                            <span className="text-pink-500 font-extrabold">{activeCurrency === 'INR' ? '₹' : '$'}</span>
                            <span>{activeCurrency}</span>
                            <ChevronDown className="w-3 h-3" />
                        </button>
                        {currencyOpen && (
                            <div className="absolute right-0 mt-2 w-28 bg-[#111111] border border-zinc-800 rounded-lg p-1 shadow-2xl z-50">
                                <button
                                    onClick={() => { setActiveCurrency('INR'); setCurrencyOpen(false); setStatusToast('Currency set to INR (₹)'); setTimeout(() => setStatusToast(null), 2000); }}
                                    className="w-full text-left px-3.5 py-1.5 text-xxs text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition"
                                >
                                    INR (Rupees)
                                </button>
                                <button
                                    onClick={() => { setActiveCurrency('USD'); setCurrencyOpen(false); setStatusToast('Currency set to USD ($)'); setTimeout(() => setStatusToast(null), 2000); }}
                                    className="w-full text-left px-3.5 py-1.5 text-xxs text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition"
                                >
                                    USD (Dollars)
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Ask AI Assistant - Pulsing Action button */}
                    <button
                        onClick={() => onNavigate('ai-assistant')}
                        className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-violet-500/20 bg-violet-950/20 hover:bg-violet-900/10 text-violet-400 hover:text-white text-xs font-semibold tracking-wide transition uppercase cursor-pointer"
                    >
                        <Sparkles className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                        <span className="hidden sm:inline">Ask AI</span>
                    </button>

                    {/* Wishlist Bookmarks */}
                    <button
                        onClick={handleToggleWishlist}
                        className="p-2 text-zinc-400 hover:text-white transition relative hidden sm:block"
                        title={isMounted && isAuthenticated ? 'Toggle Wishlist' : 'Sign in to use Wishlist'}
                    >
                        <Heart className={`w-4.5 h-4.5 ${isMounted && wishlisted.length > 0 ? 'fill-pink-500 text-pink-500' : 'text-zinc-400'}`} />
                    </button>

                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => setNotificationOpen(!notificationOpen)}
                            className="p-2 text-zinc-400 hover:text-white transition relative"
                            title="Notifications Hub"
                        >
                            <Bell className="w-4.5 h-4.5" />
                            {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 flex items-center justify-center rounded-full bg-pink-500 text-[8px] font-black text-white">{unreadCount}</span>}
                        </button>
                        {notificationOpen && (
                            <div className="absolute right-0 mt-2.5 w-80 bg-[#111111] border border-zinc-850 p-4 rounded-xl shadow-2xl z-50 space-y-3">
                                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                                    <h4 className="text-xs font-bold text-white">Notifications</h4>
                                    <div className="flex gap-2">
                                        {unreadCount > 0 && (
                                            <button onClick={handleMarkAllRead} className="text-[9px] text-violet-400 hover:text-white font-bold uppercase tracking-wider">Mark All Read</button>
                                        )}
                                    </div>
                                </div>
                                <div className="space-y-2 text-[10px] max-h-52 overflow-y-auto">
                                    {notifications.length === 0 ? (
                                        <p className="text-zinc-500 py-4 text-center">No notifications yet</p>
                                    ) : (
                                        notifications.map((n) => (
                                            <div key={n.id} className={`p-2 rounded-lg hover:bg-zinc-900 transition flex justify-between items-start gap-2 ${!n.isRead ? 'bg-zinc-900/50 border-l-2 border-pink-500' : ''}`}>
                                                <div>
                                                    <p className={`text-xs ${!n.isRead ? 'text-white font-bold' : 'text-zinc-400'}`}>{n.title}</p>
                                                    <p className="text-zinc-500 font-light mt-0.5">{n.message}</p>
                                                </div>
                                                <button onClick={() => handleDeleteNotification(n.id)} className="text-zinc-600 hover:text-pink-400 shrink-0 p-1">
                                                    <X className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Cart Basket */}
                    <button
                        onClick={() => onNavigate('cart')}
                        className="relative p-2 text-zinc-300 hover:text-white transition focus:outline-none cursor-pointer flex items-center space-x-1.5"
                    >
                        <ShoppingBag className="w-5.5 h-5.5 text-zinc-250" />
                        <div className="hidden leading-none xl:block">
                            <span className="block text-[9px] text-zinc-550 font-bold uppercase tracking-widest">Bag</span>
                            <span className="block text-xs font-black text-white" suppressHydrationWarning>{cartItemsCount} Items</span>
                        </div>
                        {isMounted && cartItemsCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-violet-500 text-[10px] font-black text-white shadow-md animate-bounce">
                                {cartItemsCount}
                            </span>
                        )}
                    </button>

                    {/* Authenticated user control / Sign in */}
                    {isMounted && isAuthenticated ? (
                        <div className="relative">
                            <button
                                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                className="flex items-center space-x-2 text-zinc-300 hover:text-white focus:outline-none transition cursor-pointer"
                            >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center text-xs border border-white/10 font-bold text-white shadow">
                                    {user?.firstName ? user.firstName[0].toUpperCase() : 'U'}
                                </div>
                                <div className="hidden xl:block text-[11px] leading-tight text-left">
                                    <span className="block text-zinc-550 font-medium">Hello, {user?.firstName}</span>
                                    <span className="block font-bold text-zinc-200">Account & Lists</span>
                                </div>
                                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                            </button>

                            {profileDropdownOpen && (
                                <div className="absolute right-0 mt-3 w-56 bg-[#111111] border border-zinc-800 rounded-lg p-2 shadow-2xl z-50">
                                    <div className="px-4 py-2 border-b border-zinc-800 mb-1 cursor-default">
                                        <p className="text-[10px] text-zinc-500">Logged in as</p>
                                        <p className="text-xs font-semibold truncate text-zinc-300">{user?.email}</p>
                                    </div>
                                    <button
                                        onClick={() => { setProfileDropdownOpen(false); onNavigate('dashboard'); }}
                                        className="flex items-center w-full px-4 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-md transition"
                                    >
                                        <Store className="w-4 h-4 mr-2 text-violet-400" />
                                        <span>{getDashboardLabel()}</span>
                                    </button>
                                    <button
                                        onClick={() => { setProfileDropdownOpen(false); onNavigate('orders'); }}
                                        className="flex items-center w-full px-4 py-2 text-xs text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-md transition"
                                    >
                                        <ShoppingBag className="w-4 h-4 mr-2 text-pink-400" />
                                        <span>My Orders</span>
                                    </button>
                                    {user?.role !== 'SELLER' && (
                                        <button
                                            onClick={() => {
                                                setProfileDropdownOpen(false);
                                                onNavigate('dashboard');
                                            }}
                                            className="flex items-center w-full px-4 py-2 text-xs text-zinc-350 hover:text-white hover:bg-zinc-800 rounded-md transition border-t border-zinc-850 mt-1"
                                        >
                                            <Store className="w-4 h-4 mr-2 text-zinc-500" />
                                            <span>Become a Seller</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={() => {
                                            setProfileDropdownOpen(false);
                                            logout();
                                            onNavigate('home');
                                        }}
                                        className="flex items-center w-full px-4 py-2 text-xs text-pink-400 hover:bg-pink-900/10 rounded-md transition border-t border-zinc-850 mt-1 font-bold"
                                    >
                                        <LogOut className="w-4 h-4 mr-2" />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={() => onNavigate('auth')}
                            className="flex items-center space-x-1.5 px-4.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white hover:opacity-90 text-xs font-bold tracking-wide transition cursor-pointer shadow"
                        >
                            <UserIcon className="w-4 h-4" />
                            <span>Sign In</span>
                        </button>
                    )}

                    {/* Mobile Hamburger toggle */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 text-zinc-400 hover:text-white"
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* SECONDARY NAVIGATION BAR (HIGH DENSITY MARKETS NAVIGATION) */}
            <div className="w-full bg-[#18181B] border-t border-zinc-850">
                <div className="max-w-[1600px] mx-auto px-4 lg:px-6 flex items-center justify-between overflow-x-auto py-2.5 scrollbar-thin text-xs text-zinc-450 font-bold whitespace-nowrap gap-6">
                    <div className="flex items-center space-x-6">
                        <button onClick={() => onNavigate('home')} className="flex items-center space-x-1 hover:text-white text-zinc-200 transition">
                            <Menu className="w-4 h-4" />
                            <span>All Categories</span>
                        </button>
                        {['Electronics', 'Fashion', 'Home', 'Mobiles', 'Computers', 'Beauty', 'Sports', 'Furniture', 'Kitchen', 'Books', 'Groceries'].map((sec) => (
                            <button
                                key={sec}
                                onClick={() => onNavigate(`search?category=${sec.toLowerCase()}`)}
                                className="hover:text-white transition cursor-pointer"
                            >
                                {sec}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center space-x-5 text-pink-400 hover:text-pink-300">
                        <button onClick={() => onNavigate('search?promo=deals')} className="hover:text-white transition font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-violet-400">🔥 Today's Deals</button>
                        <button onClick={() => onNavigate('search?promo=new')} className="hover:text-white transition">New Arrivals</button>
                        <button onClick={() => onNavigate('search?promo=best')} className="hover:text-white transition">Best Sellers</button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Panel */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-[#111111] border-b border-zinc-800 px-4 py-4 space-y-4">
                    <div className="relative w-full">
                        <SearchAutocomplete
                            onNavigate={(page) => {
                                setMobileMenuOpen(false);
                                onNavigate(page);
                            }}
                            currentRoute={currentPage}
                            onVoiceSearchStart={() => {
                                setMobileMenuOpen(false);
                                handleVoiceSearchStart();
                            }}
                            onImageSearchStart={() => {
                                setMobileMenuOpen(false);
                                handleImageSearchStart();
                            }}
                        />
                    </div>
                    <div className="flex flex-col space-y-2.5 text-sm text-zinc-400">
                        <button onClick={() => { setMobileMenuOpen(false); onNavigate('home'); }} className="text-left py-1 hover:text-white">Home</button>
                        <button onClick={() => { setMobileMenuOpen(false); onNavigate('search'); }} className="text-left py-1 hover:text-white">Product Catalog</button>
                        <button onClick={() => { setMobileMenuOpen(false); onNavigate('ai-assistant'); }} className="text-left py-1 hover:text-white text-violet-400 font-bold">Ask AI Shopping Assistant</button>
                        <button onClick={() => { setMobileMenuOpen(false); onNavigate('orders'); }} className="text-left py-1 hover:text-white">Track Orders</button>
                    </div>
                </div>
            )}
            {/* Simulated Voice Search listening overlay */}
            {isListening && (
                <div className="fixed inset-0 z-[100] flex flex-col justify-center items-center bg-black/85 backdrop-blur-md transition-opacity duration-300">
                    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl max-w-sm w-full text-center space-y-6 shadow-2xl relative overflow-hidden">
                        {/* Audio Wave anim elements */}
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-violet-500 via-pink-500 to-indigo-500" />

                        <div className="w-20 h-20 bg-pink-500/10 border-2 border-pink-500/20 rounded-full flex items-center justify-center mx-auto animate-ping">
                            <Mic className="w-8 h-8 text-pink-500" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-sm font-black uppercase text-zinc-100 tracking-wider">Listening to Voice...</h3>
                            <p className="text-xs text-zinc-500 font-light px-4 leading-relaxed">
                                Please speak near your mic. Suggestion: <span className="text-zinc-350">"Sony XM6 headphones"</span>
                            </p>
                        </div>

                        <div className="flex justify-center space-x-1.5 pt-2">
                            {[...Array(5)].map((_, i) => (
                                <span key={i} className="w-1 bg-pink-500 rounded-full animate-bounce" style={{ height: `${20 + i * 10}px`, animationDelay: `${i * 150}ms` }} />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Simulated Vision Analyzer Search scan overlay */}
            {isAnalyzingImage && (
                <div className="fixed inset-0 z-[100] flex flex-col justify-center items-center bg-black/85 backdrop-blur-md transition-opacity duration-300">
                    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl max-w-sm w-full text-center space-y-6 shadow-2xl relative overflow-hidden">
                        {/* Laser Scan line beam animation */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-violet-400 opacity-80 animate-bounce duration-1000" />

                        <div className="w-20 h-20 bg-violet-500/10 border-2 border-violet-500/20 rounded-full flex items-center justify-center mx-auto">
                            <Camera className="w-8 h-8 text-violet-400 animate-pulse" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-sm font-black uppercase text-zinc-100 tracking-wider">Analyzing Image...</h3>
                            <p className="text-xs text-zinc-500 font-light px-4 leading-relaxed">
                                Scanning visual contours & segmenting item catalog features.
                            </p>
                        </div>

                        <div className="w-full bg-zinc-950 rounded-xl h-2 overflow-hidden border border-white/5">
                            <div className="bg-gradient-to-r from-violet-600 to-pink-500 h-full rounded animate-pulse" style={{ width: '80%' }} />
                        </div>
                    </div>
                </div>
            )}
            {locationPopupStage !== 'none' && (
                <div className="fixed inset-0 z-[100] flex flex-col justify-center items-center bg-black/85 backdrop-blur-md animate-fade-in px-4">
                    <div className="bg-zinc-900 border border-zinc-850 glass-panel p-6 sm:p-8 rounded-3xl max-w-sm w-full space-y-6 shadow-2xl relative animate-scale-in">
                        <button
                            type="button"
                            onClick={() => {
                                setLocationPopupStage('none');
                                sessionStorage.setItem('viscart_location_not_now', 'true');
                            }}
                            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/5 text-zinc-450 hover:text-white transition cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {isLocating ? (
                            <div className="text-center py-6 space-y-4">
                                <div className="w-12 h-12 border-4 border-violet-500/20 border-t-pink-500 rounded-full animate-spin mx-auto" />
                                <div className="space-y-1">
                                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Detecting Location...</h3>
                                    <p className="text-[10px] text-zinc-400">Verifying satellite coordinates and regional address profiles.</p>
                                </div>
                            </div>
                        ) : locationPopupStage === 'permission' ? (
                            <div className="space-y-6">
                                <div className="text-center space-y-3">
                                    <div className="w-16 h-16 bg-gradient-to-tr from-pink-500/10 to-violet-500/10 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-2 text-2xl">
                                        📍
                                    </div>
                                    <h3 className="text-lg font-black text-white tracking-wide">
                                        Turn on your location
                                    </h3>
                                    <p className="text-xs text-zinc-400 font-light leading-relaxed">
                                        Allow location access to see accurate delivery options, nearby offers, faster shipping estimates, and local availability.
                                    </p>
                                </div>

                                {locationError && (
                                    <div className="p-3 bg-red-950/20 border border-red-500/15 rounded-xl text-xxs text-red-400 font-light text-center leading-relaxed">
                                        {locationError}
                                    </div>
                                )}

                                <div className="space-y-2.5 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleRequestLocation}
                                        className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-600 to-violet-600 hover:opacity-95 font-extrabold text-xs tracking-wider uppercase text-white transition cursor-pointer flex items-center justify-center space-x-2"
                                    >
                                        <span>Allow Location</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setLocationPopupStage('pincode')}
                                        className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 font-extrabold text-xs tracking-wider uppercase text-zinc-300 transition cursor-pointer"
                                    >
                                        Enter Pincode Manually
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setLocationPopupStage('none');
                                            sessionStorage.setItem('viscart_location_not_now', 'true');
                                        }}
                                        className="w-full text-center py-2 text-xxs text-zinc-450 hover:text-white transition font-medium cursor-pointer"
                                    >
                                        Not Now
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="space-y-1 text-center">
                                    <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center justify-center gap-1.5">
                                        <span>Enter Pincode Manually</span>
                                    </h3>
                                    <p className="text-[10px] text-zinc-400 font-light">Enter an Indian postal pincode or city name to check shipping times.</p>
                                </div>
                                <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        if (pincodeInput.trim()) {
                                            await handleSaveLocationData({
                                                city: pincodeInput,
                                                state: 'India',
                                                district: pincodeInput,
                                                country: 'India',
                                                postalCode: pincodeInput,
                                                fullAddress: pincodeInput
                                            });
                                        }
                                    }}
                                    className="space-y-3"
                                >
                                    <input
                                        type="text"
                                        placeholder="e.g. Chennai 600001 or Namakkal"
                                        value={pincodeInput}
                                        onChange={(e) => setPincodeInput(e.target.value)}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-3.5 text-xs text-white placeholder-zinc-700 focus:outline-none focus:border-pink-500 font-bold"
                                        autoFocus
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setLocationPopupStage('permission')}
                                            className="w-1/2 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-xxs font-extrabold tracking-wider uppercase text-zinc-405 transition cursor-pointer"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="submit"
                                            className="w-1/2 py-2.5 rounded-xl bg-gradient-to-r from-pink-650 to-violet-650 hover:opacity-95 font-extrabold text-xxs tracking-wider uppercase text-white transition cursor-pointer"
                                        >
                                            Submit
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {wishlistToast && (
                <div className="fixed bottom-20 right-5 z-[110] bg-zinc-900 border border-pink-500/25 px-4.5 py-3 rounded-2xl shadow-2xl flex items-center space-x-2.5 text-xs font-bold text-white animate-fade-in-up">
                    <Heart className="w-4 h-4 text-pink-500" />
                    <span>{wishlistToast}</span>
                </div>
            )}
            {statusToast && (
                <div className="fixed bottom-5 right-5 z-[110] bg-zinc-900 border border-emerald-500/25 px-4.5 py-3 rounded-2xl shadow-2xl flex items-center space-x-2.5 text-xs font-bold text-white animate-fade-in-up">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>{statusToast}</span>
                </div>
            )}
        </header>
    );
}
