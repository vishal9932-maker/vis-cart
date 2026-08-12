'use client';

import React, { useEffect, useState } from 'react';
import {
    ArrowRight,
    Flame,
    Sparkles,
    Layers,
    Cpu,
    Music,
    Gamepad2,
    ShoppingCart,
    Heart,
    Star,
    Zap,
    Clock,
    Shuffle,
    Truck,
    CheckCircle,
    BadgePercent,
    Shield
} from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { API_BASE } from '../lib/api';

interface Product {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    sku: string;
    stock: number;
    rating: number;
    reviewsCount: number;
    images: Array<{ url: string; order: number }>;
    category: { name: string; slug: string };
    brand?: { name: string };
    store?: { name: string };
    aiSummary?: string;
    emiStarts?: string | null;
    deliveryDate?: string;
}

interface LandingProps {
    onNavigate: (page: string) => void;
    currentRoute: string;
    onAddToCart?: (product: any) => void;
    onToggleWishlist?: (product: any) => void;
    onAddCompare?: (product: any) => void;
    wishlistItems?: string[];
}

export default function Landing({ onNavigate, currentRoute, onAddToCart, onToggleWishlist, onAddCompare, wishlistItems }: LandingProps) {
    const { addItem, setMiniCartOpen } = useCartStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

    // Slider controls
    const heroSlides = [
        {
            title: "Supercharged Sound. Up to 70% Off.",
            subtitle: "Deals on wireless ANC headphone nodes, Bluetooth audio & earbuds.",
            tag: "JBL | boAt Audio Outlet",
            image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200&auto=format&fit=crop&q=80",
            ctaText: "Explore Audio Deals",
            link: "search?category=audio",
            highlight: "Special launching offers double points"
        },
        {
            title: "Titanium Evolution. Apple iPhone 15 Pro Max",
            subtitle: "Unmatched performance of the A17 Pro core chip. 0% EMI starts on all credit gateways.",
            tag: "Apple Flagships",
            image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=1200&auto=format&fit=crop&q=80",
            ctaText: "Shop Apple Store",
            link: "product/iphone-15-pro-max-titanium",
            highlight: "Free shipping by tomorrow"
        },
        {
            title: "MacBook Pro M4 Max Series",
            subtitle: "The ultimate developer workstation notebook. Up to 30 hour active usage battery nodes.",
            tag: "High-End Laptops",
            image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200&auto=format&fit=crop&q=80",
            ctaText: "Upgrade Workstation",
            link: "search?category=laptops",
            highlight: "Flat INR 15,000 Bank Instant Discount"
        }
    ];

    // Carousel auto rotation
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveHeroSlide((prev) => (prev + 1) % heroSlides.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [heroSlides.length]);

    // Timer Countdown Simulator
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                let s = prev.seconds - 1;
                let m = prev.minutes;
                let h = prev.hours;
                if (s < 0) {
                    s = 59;
                    m -= 1;
                }
                if (m < 0) {
                    m = 59;
                    h -= 1;
                }
                if (h < 0) {
                    h = 23;
                }
                return { hours: h, minutes: m, seconds: s };
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Sync category selection with route query params
    useEffect(() => {
        if (currentRoute && currentRoute.startsWith('search?')) {
            const params = new URLSearchParams(currentRoute.substring(currentRoute.indexOf('?') + 1));
            const cat = params.get('category');
            if (cat) {
                setSelectedCategory(cat.toLowerCase());
            } else {
                setSelectedCategory('all');
            }
        } else {
            setSelectedCategory('all');
        }
    }, [currentRoute]);

    // Load products from backend (fallback to rich mock list if unreachable)
    useEffect(() => {
        async function fetchProducts() {
            try {
                const res = await fetch(`${API_BASE}/api/v1/products`);
                const data = await res.json();
                if (data.status === 'success' && data.products) {
                    setProducts(data.products);
                } else {
                    throw new Error('Invalid product structure.');
                }
            } catch (err: any) {
                console.warn('Backend product fetch unavailable. Using fallback client mock seeds.');
                setProducts([
                    // ── ELECTRONICS / SMARTPHONES ──
                    { id: 'prod-iphone16', name: 'iPhone 16 Pro Max (256GB)', slug: 'iphone-16-pro-max', description: 'The latest flagship Apple iPhone with titanium design, advanced cameras, and supercharged A18 Pro chip.', price: 144900, compareAtPrice: 149900, sku: 'AP-IP16PM-256-TI', stock: 12, rating: 4.9, reviewsCount: 226, images: [{ url: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&fit=crop', order: 0 }], category: { name: 'Electronics', slug: 'electronics' }, brand: { name: 'Apple' }, aiSummary: 'Premium titanium build. A18 chip benchmarked 30% faster than previous gen.', emiStarts: 'INR 6,990/mo', deliveryDate: 'Tomorrow, 10 AM' },
                    { id: 'prod-sonywh1000', name: 'Sony WH-1000XM5 Wireless ANC', slug: 'sony-wh1000xm5', description: 'Industry-leading noise cancelling wireless headphones with exceptional sound clarity and 30-hour battery life.', price: 29990, compareAtPrice: 34990, sku: 'SN-WH5-BLK', stock: 45, rating: 4.8, reviewsCount: 512, images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&fit=crop', order: 0 }], category: { name: 'Electronics', slug: 'electronics' }, brand: { name: 'Sony' }, aiSummary: 'Top class noise cancelling performance. Microphones filter background speech completely.', emiStarts: 'INR 1,440/mo', deliveryDate: 'Friday, 2 PM' },
                    { id: 'prod-macbookpro16', name: 'MacBook Pro 16" M4 Max', slug: 'macbook-pro-16-m4-max', description: 'The ultimate production workstation laptop featuring the groundbreaking Apple M4 Max chip.', price: 349900, compareAtPrice: 359900, sku: 'AP-MBP16-M4M', stock: 6, rating: 4.9, reviewsCount: 42, images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&fit=crop', order: 0 }], category: { name: 'Electronics', slug: 'electronics' }, brand: { name: 'Apple' }, aiSummary: 'Compiles heavy projects in milliseconds. Extremely silent design under intensive workloads.', emiStarts: 'INR 16,840/mo', deliveryDate: 'Tomorrow, 9 AM' },
                    { id: 'prod-boseqcultra', name: 'Bose QuietComfort Ultra ANC', slug: 'bose-quietcomfort-ultra', description: 'Bose spatial audio headphones with advanced noise cancellation.', price: 35900, compareAtPrice: 39900, sku: 'BS-QC-ULTRA', stock: 22, rating: 4.7, reviewsCount: 167, images: [{ url: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&fit=crop', order: 0 }], category: { name: 'Electronics', slug: 'electronics' }, brand: { name: 'Bose' }, aiSummary: 'Best comfort for long flights. Immersive spatial audio.', emiStarts: 'INR 1,730/mo', deliveryDate: 'Tomorrow, 5 PM' },
                    { id: 'prod-watchultra2', name: 'Apple Watch Ultra 2 (Alpine)', slug: 'apple-watch-ultra-2', description: 'The most rugged Apple Watch. Features dual-frequency GPS and 36-hour battery.', price: 89900, compareAtPrice: 94900, sku: 'AP-WAT-ULTRA2', stock: 14, rating: 4.8, reviewsCount: 98, images: [{ url: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=500&fit=crop', order: 0 }], category: { name: 'Electronics', slug: 'electronics' }, brand: { name: 'Apple' }, aiSummary: 'Stands underwater 100m. Brightness reaches 3000 nits.', emiStarts: 'INR 4,320/mo', deliveryDate: 'Tomorrow, 10 AM' },
                    // ── MOBILES ──
                    { id: 'prod-s24ultra', name: 'Samsung Galaxy S24 Ultra', slug: 'samsung-galaxy-s24-ultra', description: 'Galaxy AI flagship with built-in S Pen, 200MP camera, and titanium frame.', price: 129999, compareAtPrice: 139999, sku: 'SS-S24U-256-TI', stock: 20, rating: 4.8, reviewsCount: 410, images: [{ url: 'https://images.unsplash.com/photo-1602810318660-33571aa6b69b?w=500&fit=crop', order: 0 }], category: { name: 'Mobiles', slug: 'mobiles' }, brand: { name: 'Samsung' }, aiSummary: 'Galaxy AI features redefine productivity. S Pen comes free inside.', emiStarts: 'INR 6,250/mo', deliveryDate: 'Tomorrow, 11 AM' },
                    { id: 'prod-pixel9pro', name: 'Google Pixel 9 Pro XL', slug: 'google-pixel-9-pro-xl', description: 'Pure Android flagship with Google Tensor G4 chip and Magic Eraser AI camera.', price: 109999, compareAtPrice: 119999, sku: 'GP-P9PXL-256', stock: 18, rating: 4.7, reviewsCount: 289, images: [{ url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500&fit=crop', order: 0 }], category: { name: 'Mobiles', slug: 'mobiles' }, brand: { name: 'Google' }, aiSummary: 'Best Android camera experience. Guaranteed 7 years of OS updates.', emiStarts: 'INR 5,300/mo', deliveryDate: 'Saturday, 9 AM' },
                    { id: 'prod-oneplus13', name: 'OnePlus 13 (Midnight Ocean)', slug: 'oneplus-13', description: 'Snapdragon 8 Elite flagship with 100W SuperVOOC charging and Hasselblad cameras.', price: 69999, compareAtPrice: 74999, sku: 'OP-13-512-BLK', stock: 35, rating: 4.6, reviewsCount: 321, images: [{ url: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=500&fit=crop', order: 0 }], category: { name: 'Mobiles', slug: 'mobiles' }, brand: { name: 'OnePlus' }, aiSummary: 'Blazing-fast charging. Flagship performance at mid-range pricing.', emiStarts: 'INR 3,370/mo', deliveryDate: 'Friday, 2 PM' },
                    // ── COMPUTERS ──
                    { id: 'prod-dellxps15', name: 'Dell XPS 15 (Intel Core Ultra 9)', slug: 'dell-xps-15', description: 'Premium 15.6" OLED laptop with Intel Core Ultra 9, RTX 4070, 32GB RAM.', price: 189999, compareAtPrice: 209999, sku: 'DL-XPS15-U9-4070', stock: 8, rating: 4.7, reviewsCount: 134, images: [{ url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&fit=crop', order: 0 }], category: { name: 'Computers', slug: 'computers' }, brand: { name: 'Dell' }, aiSummary: 'Stunning OLED display. Discrete GPU handles creative workloads efficiently.', emiStarts: 'INR 9,150/mo', deliveryDate: 'Monday, 10 AM' },
                    { id: 'prod-rogallyz1', name: 'ASUS ROG Ally AMD Z1 Extreme', slug: 'asus-rog-ally-amd-z1-extreme', description: 'Handheld Windows gaming console featuring AMD Ryzen Z1 Extreme processor.', price: 59990, compareAtPrice: 79990, sku: 'ASU-ROG-ALLY-Z1E', stock: 19, rating: 4.5, reviewsCount: 345, images: [{ url: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=500&fit=crop', order: 0 }], category: { name: 'Computers', slug: 'computers' }, brand: { name: 'ASUS' }, aiSummary: 'Handles AAA games at 60FPS. Screen is exceptionally bright at 500 nits.', emiStarts: 'INR 2,890/mo', deliveryDate: 'Saturday, 11 AM' },
                    { id: 'prod-lgultragear', name: 'LG UltraGear 27" 4K OLED 240Hz', slug: 'lg-ultragear-27-oled', description: 'Blazing 27" OLED gaming monitor with 4K resolution, 240Hz refresh & 0.03ms response time.', price: 89999, compareAtPrice: 99999, sku: 'LG-UG27-4K-OLED', stock: 11, rating: 4.8, reviewsCount: 78, images: [{ url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&fit=crop', order: 0 }], category: { name: 'Computers', slug: 'computers' }, brand: { name: 'LG' }, aiSummary: 'Zero-burn OLED panel. Ideal for competitive gamers and content creators.', emiStarts: 'INR 4,340/mo', deliveryDate: 'Tuesday, 12 PM' },
                    // ── FASHION ──
                    { id: 'prod-nikeair', name: 'Nike Air Max 270 React ENG', slug: 'nike-air-max-270', description: 'Iconic Air Max cushioning redesigned with React foam for all-day comfort and style.', price: 12995, compareAtPrice: 15995, sku: 'NK-AM270-WHT-10', stock: 60, rating: 4.5, reviewsCount: 892, images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&fit=crop', order: 0 }], category: { name: 'Fashion', slug: 'fashion' }, brand: { name: 'Nike' }, aiSummary: 'Lightweight React midsole. Best sneaker for casual and gym wear.', emiStarts: 'INR 625/mo', deliveryDate: 'Tomorrow, 6 PM' },
                    { id: 'prod-levis511', name: 'Levi\'s 511 Slim Fit Jeans', slug: 'levis-511-slim', description: 'Classic slim-fit denim jeans in stretch fabric for all-day comfort. Available in multiple washes.', price: 3499, compareAtPrice: 4499, sku: 'LV-511-32-INDIGO', stock: 120, rating: 4.4, reviewsCount: 1243, images: [{ url: 'https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=500&fit=crop', order: 0 }], category: { name: 'Fashion', slug: 'fashion' }, brand: { name: 'Levi\'s' }, aiSummary: 'Stretch denim moves with you. Timeless silhouette for every occasion.', emiStarts: undefined, deliveryDate: 'Tomorrow, 8 PM' },
                    { id: 'prod-rayban', name: 'Ray-Ban Aviator Classic Gold', slug: 'rayban-aviator-classic', description: 'The original aviator sunglasses with crystal green G-15 lenses and gold metal frame.', price: 8990, compareAtPrice: 10990, sku: 'RB-3025-001-58', stock: 45, rating: 4.7, reviewsCount: 567, images: [{ url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&fit=crop', order: 0 }], category: { name: 'Fashion', slug: 'fashion' }, brand: { name: 'Ray-Ban' }, aiSummary: 'Iconic aviator silhouette. 100% UV protection certified.', emiStarts: undefined, deliveryDate: 'Saturday, 3 PM' },
                    { id: 'prod-fosssilwatch', name: 'Fossil Gen 6 Smartwatch', slug: 'fossil-gen6-smartwatch', description: 'Wear OS 3 smartwatch with Snapdragon 4100+, SpO2 sensor and rapid charging.', price: 24995, compareAtPrice: 29995, sku: 'FO-GEN6-BLK-44', stock: 30, rating: 4.3, reviewsCount: 234, images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&fit=crop', order: 0 }], category: { name: 'Fashion', slug: 'fashion' }, brand: { name: 'Fossil' }, aiSummary: 'Full Wear OS experience. Stylish analogue-inspired look.', emiStarts: 'INR 1,205/mo', deliveryDate: 'Monday, 10 AM' },
                    // ── HOME ──
                    { id: 'prod-dysonv15', name: 'Dyson V15 Detect Absolute', slug: 'dyson-v15-detect', description: 'Laser-guided cordless vacuum with HEPA filtration and piezo sensor that counts particles.', price: 62900, compareAtPrice: 69900, sku: 'DY-V15-DET-ABS', stock: 16, rating: 4.9, reviewsCount: 312, images: [{ url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&fit=crop', order: 0 }], category: { name: 'Home', slug: 'home' }, brand: { name: 'Dyson' }, aiSummary: 'Laser reveals hidden dust. HEPA filters capture 99.97% of particles.', emiStarts: 'INR 3,031/mo', deliveryDate: 'Saturday, 12 PM' },
                    { id: 'prod-philipshue', name: 'Philips Hue Starter Kit (4 Bulbs)', slug: 'philips-hue-starter-kit', description: '4 smart colour LED bulbs with Hue Bridge. Control via app, voice and automation.', price: 14990, compareAtPrice: 17990, sku: 'PH-HUE-4B-KIT', stock: 50, rating: 4.6, reviewsCount: 445, images: [{ url: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=500&fit=crop', order: 0 }], category: { name: 'Home', slug: 'home' }, brand: { name: 'Philips' }, aiSummary: '16 million colours. Sync lights with music and movies effortlessly.', emiStarts: undefined, deliveryDate: 'Monday, 11 AM' },
                    { id: 'prod-nestthermo', name: 'Google Nest Smart Thermostat', slug: 'google-nest-thermostat', description: 'Energy-saving smart thermostat that learns your schedule and programs itself automatically.', price: 12999, compareAtPrice: 14999, sku: 'GG-NEST-THERM-4', stock: 28, rating: 4.7, reviewsCount: 198, images: [{ url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=500&fit=crop', order: 0 }], category: { name: 'Home', slug: 'home' }, brand: { name: 'Google' }, aiSummary: 'Saves avg 15% on heating/cooling. App-controlled from anywhere.', emiStarts: undefined, deliveryDate: 'Tuesday, 9 AM' },
                    // ── BEAUTY ──
                    { id: 'prod-dysonair', name: 'Dyson Airwrap Multi-Styler', slug: 'dyson-airwrap-multi-styler', description: 'Style and dry simultaneously with Coanda airflow. No extreme heat damage to hair.', price: 45900, compareAtPrice: 49900, sku: 'DY-AWR-COMP-FUCH', stock: 14, rating: 4.8, reviewsCount: 678, images: [{ url: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=500&fit=crop', order: 0 }], category: { name: 'Beauty', slug: 'beauty' }, brand: { name: 'Dyson' }, aiSummary: 'Coanda technology styles without extreme heat. 6 attachments included.', emiStarts: 'INR 2,211/mo', deliveryDate: 'Friday, 5 PM' },
                    { id: 'prod-olay-serum', name: 'Olay Regenerist Micro-Sculpting Serum', slug: 'olay-regenerist-serum', description: 'Advanced anti-ageing serum with Niacinamide B3 complex for firmer, younger-looking skin.', price: 1299, compareAtPrice: 1699, sku: 'OL-REG-MSS-50ML', stock: 200, rating: 4.5, reviewsCount: 2341, images: [{ url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&fit=crop', order: 0 }], category: { name: 'Beauty', slug: 'beauty' }, brand: { name: 'Olay' }, aiSummary: 'Clinically proven to reduce fine lines in 4 weeks. Lightweight, no residue.', emiStarts: undefined, deliveryDate: 'Tomorrow, 6 PM' },
                    { id: 'prod-nykaa-lip', name: 'Nykaa Matte-iful Pro Lipstick Set', slug: 'nykaa-matte-lip-set', description: 'Set of 6 long-wearing matte lipsticks in curated shades for all skin tones.', price: 1499, compareAtPrice: 1999, sku: 'NK-MATTE-PRO-6PK', stock: 180, rating: 4.4, reviewsCount: 1120, images: [{ url: 'https://images.unsplash.com/photo-1586495777744-4e6232bf2919?w=500&fit=crop', order: 0 }], category: { name: 'Beauty', slug: 'beauty' }, brand: { name: 'Nykaa' }, aiSummary: '12-hour wear. Hydrating formula with Vitamin E for smooth application.', emiStarts: undefined, deliveryDate: 'Tomorrow, 3 PM' },
                    // ── SPORTS ──
                    { id: 'prod-garminforerunner', name: 'Garmin Forerunner 965 GPS Watch', slug: 'garmin-forerunner-965', description: 'Premium GPS running watch with AMOLED display, HRV status, and 31-day battery life.', price: 69990, compareAtPrice: 74990, sku: 'GM-FR965-TT-BLK', stock: 12, rating: 4.8, reviewsCount: 187, images: [{ url: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500&fit=crop', order: 0 }], category: { name: 'Sports', slug: 'sports' }, brand: { name: 'Garmin' }, aiSummary: 'Training readiness score. Tracks 30+ sports modes including triathlon.', emiStarts: 'INR 3,371/mo', deliveryDate: 'Saturday, 10 AM' },
                    { id: 'prod-adidasyoga', name: 'Adidas Premium Yoga Mat (6mm)', slug: 'adidas-yoga-mat-6mm', description: 'Non-slip eco-friendly TPE yoga mat with alignment lines and carrying strap.', price: 2499, compareAtPrice: 3299, sku: 'AD-YM6-BLK-GRN', stock: 95, rating: 4.5, reviewsCount: 432, images: [{ url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500&fit=crop', order: 0 }], category: { name: 'Sports', slug: 'sports' }, brand: { name: 'Adidas' }, aiSummary: 'Anti-slip texture holds firm in hot yoga. Eco-friendly TPE material.', emiStarts: undefined, deliveryDate: 'Tuesday, 4 PM' },
                    { id: 'prod-bowflex-dumb', name: 'Bowflex SelectTech 552 Dumbbells (Pair)', slug: 'bowflex-selecttech-552', description: 'Adjustable dumbbell pair replacing 15 sets of weights. Dial to any weight 2.5–52.5 lbs.', price: 34999, compareAtPrice: 42000, sku: 'BF-ST552-PAIR', stock: 9, rating: 4.9, reviewsCount: 276, images: [{ url: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=500&fit=crop', order: 0 }], category: { name: 'Sports', slug: 'sports' }, brand: { name: 'Bowflex' }, aiSummary: 'Space-saving design. Quick dial mechanism adjusts weights in seconds.', emiStarts: 'INR 1,687/mo', deliveryDate: 'Monday, 2 PM' },
                    // ── FURNITURE ──
                    { id: 'prod-hermanmiller', name: 'Herman Miller Aeron Chair (Size B)', slug: 'herman-miller-aeron', description: 'Ergonomic office chair with 8Z Pellicle mesh, PostureFit SL lumbar support and tilt limiter.', price: 129000, compareAtPrice: 145000, sku: 'HM-AERON-B-GR', stock: 5, rating: 4.9, reviewsCount: 89, images: [{ url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&fit=crop', order: 0 }], category: { name: 'Furniture', slug: 'furniture' }, brand: { name: 'Herman Miller' }, aiSummary: 'Clinically proven to reduce back pain. 12-year warranty included.', emiStarts: 'INR 6,213/mo', deliveryDate: 'In 3-5 business days' },
                    { id: 'prod-ikea-desk', name: 'IKEA RODULF Sit/Stand Desk 140cm', slug: 'ikea-rodulf-sit-stand-desk', description: 'Height-adjustable electric standing desk 60–124cm with anti-collision system and USB charging.', price: 49999, compareAtPrice: 55999, sku: 'IK-RODULF-140-WH', stock: 15, rating: 4.6, reviewsCount: 213, images: [{ url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&fit=crop', order: 0 }], category: { name: 'Furniture', slug: 'furniture' }, brand: { name: 'IKEA' }, aiSummary: 'Electric height adjustment in 15 seconds. Reduces sedentary sitting time.', emiStarts: 'INR 2,411/mo', deliveryDate: 'In 5-7 business days' },
                    // ── KITCHEN ──
                    { id: 'prod-instantpot', name: 'Instant Pot Duo 7-in-1 (6L)', slug: 'instant-pot-duo-6l', description: 'Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker and warmer in one.', price: 7999, compareAtPrice: 9999, sku: 'IP-DUO-6L-BLK', stock: 75, rating: 4.7, reviewsCount: 3421, images: [{ url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&fit=crop', order: 0 }], category: { name: 'Kitchen', slug: 'kitchen' }, brand: { name: 'Instant Pot' }, aiSummary: 'Cuts cooking time by 70%. 7 appliances in one pot saves counter space.', emiStarts: undefined, deliveryDate: 'Tomorrow, 8 AM' },
                    { id: 'prod-nespresso', name: 'Nespresso Vertuo Next Coffee Machine', slug: 'nespresso-vertuo-next', description: 'Centrifusion extraction technology for barista-quality coffee at home with 5 cup sizes.', price: 18990, compareAtPrice: 22990, sku: 'NS-VN-GGY', stock: 32, rating: 4.6, reviewsCount: 876, images: [{ url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&fit=crop', order: 0 }], category: { name: 'Kitchen', slug: 'kitchen' }, brand: { name: 'Nespresso' }, aiSummary: 'One-touch barista coffee. Bluetooth connected for personalised brew profiles.', emiStarts: 'INR 915/mo', deliveryDate: 'Saturday, 11 AM' },
                    { id: 'prod-vitamix', name: 'Vitamix E310 Explorian Blender', slug: 'vitamix-e310-blender', description: 'Professional-grade blender with 10 variable speeds, pulse feature and self-cleaning cycle.', price: 34500, compareAtPrice: 39500, sku: 'VM-E310-RED', stock: 18, rating: 4.8, reviewsCount: 421, images: [{ url: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=500&fit=crop', order: 0 }], category: { name: 'Kitchen', slug: 'kitchen' }, brand: { name: 'Vitamix' }, aiSummary: 'Aircraft-grade stainless blades. Handles ice, nuts and whole fruits effortlessly.', emiStarts: 'INR 1,664/mo', deliveryDate: 'Monday, 9 AM' },
                    // ── BOOKS ──
                    { id: 'prod-atomic-habits', name: 'Atomic Habits — James Clear (Hardcover)', slug: 'atomic-habits-hardcover', description: 'The #1 bestselling guide to breaking bad habits and building good ones. Over 15 million copies sold.', price: 699, compareAtPrice: 999, sku: 'BK-ATOMIC-HC', stock: 500, rating: 4.9, reviewsCount: 45210, images: [{ url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&fit=crop', order: 0 }], category: { name: 'Books', slug: 'books' }, brand: { name: 'James Clear' }, aiSummary: 'Evidence-backed habit framework. Changed the productivity genre forever.', emiStarts: undefined, deliveryDate: 'Tomorrow, 7 AM' },
                    { id: 'prod-kindle-scribe', name: 'Kindle Scribe 64GB Premium Pen', slug: 'kindle-scribe-64gb', description: 'The first Kindle for reading and writing. 10.2" 300ppi display with basic pen included.', price: 34999, compareAtPrice: 39999, sku: 'AZ-KS-64-PRM-PEN', stock: 25, rating: 4.6, reviewsCount: 1123, images: [{ url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&fit=crop', order: 0 }], category: { name: 'Books', slug: 'books' }, brand: { name: 'Amazon' }, aiSummary: 'Read and annotate PDFs natively. Weeks of battery on a single charge.', emiStarts: 'INR 1,686/mo', deliveryDate: 'Saturday, 10 AM' },
                    // ── GROCERIES ──
                    { id: 'prod-tata-salt', name: 'Tata Salt Lite Low Sodium (1kg x6)', slug: 'tata-salt-lite-6kg', description: 'Clinically tested 15% lower sodium salt for a heart-healthy lifestyle. Iodised and fortified.', price: 349, compareAtPrice: 420, sku: 'TS-SALT-LITE-6KG', stock: 1000, rating: 4.5, reviewsCount: 9871, images: [{ url: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=500&fit=crop', order: 0 }], category: { name: 'Groceries', slug: 'groceries' }, brand: { name: 'Tata' }, aiSummary: 'WHO-recommended low-sodium variant. Ideal for hypertension management.', emiStarts: undefined, deliveryDate: 'Today by 9 PM' },
                    { id: 'prod-organic-oats', name: 'True Elements Organic Rolled Oats (2kg)', slug: 'true-elements-organic-oats-2kg', description: 'Certified organic whole grain rolled oats. Zero preservatives, cholesterol free and gluten-friendly.', price: 549, compareAtPrice: 699, sku: 'TE-OATS-ORG-2KG', stock: 800, rating: 4.7, reviewsCount: 5432, images: [{ url: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500&fit=crop', order: 0 }], category: { name: 'Groceries', slug: 'groceries' }, brand: { name: 'True Elements' }, aiSummary: 'High fibre for heart health. Ready in 3 minutes — great for busy mornings.', emiStarts: undefined, deliveryDate: 'Today by 11 PM' },
                    { id: 'prod-amul-ghee', name: 'Amul Pure Ghee (1L Tin)', slug: 'amul-pure-ghee-1l', description: 'Made from fresh cream. Rich aroma, golden colour and traditional flavour. A1 quality certified.', price: 599, compareAtPrice: 650, sku: 'AM-GHEE-1L-TIN', stock: 1200, rating: 4.8, reviewsCount: 12340, images: [{ url: 'https://images.unsplash.com/photo-1558642891-54be180ea339?w=500&fit=crop', order: 0 }], category: { name: 'Groceries', slug: 'groceries' }, brand: { name: 'Amul' }, aiSummary: 'High smoke point makes it ideal for Indian cooking. Rich in healthy fats.', emiStarts: undefined, deliveryDate: 'Today by 8 PM' }
                ]);
            } finally {
                setLoading(false);
            }
        }
        fetchProducts();
    }, []);

    const handleAddToCart = async (e: React.MouseEvent, prod: Product) => {
        e.stopPropagation();
        await addItem({
            productId: prod.id,
            variantId: null,
            name: prod.name,
            price: prod.price,
            image: prod.images[0]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&fit=crop',
            sku: prod.sku
        });
        setMiniCartOpen(true);
    };

    // Calculate percentage discount helper
    const getDiscountPercentage = (price: number, comparePrice?: number) => {
        if (!comparePrice || comparePrice <= price) return 0;
        return Math.round(((comparePrice - price) / comparePrice) * 100);
    };

    return (
        <div className="flex-1 w-full bg-background text-foreground min-h-screen pb-16 font-sans transition-colors duration-300">

            {/* 1. AUTO-SLIDING HERO BANNER LAYER (Full Width with Overlay Gradient) */}
            <section className="relative w-full h-[380px] lg:h-[480px] overflow-hidden bg-black">
                {heroSlides.map((slide, idx) => (
                    <div
                        key={idx}
                        className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${idx === activeHeroSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                    >
                        {/* Slide image overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent z-10 transition-colors duration-300" />
                        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/25 to-transparent z-10" />
                        <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-full h-full object-cover scale-102 filter brightness-[0.68]"
                        />

                        {/* Content text */}
                        <div className="absolute inset-y-0 left-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 md:mt-20 z-20 flex flex-col justify-start">
                            <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-violet-600/90 text-white rounded-full text-xxs font-black tracking-widest uppercase mb-4 w-fit">
                                <Flame className="w-3.5 h-3.5" />
                                <span>{slide.tag}</span>
                            </span>
                            <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-white mb-2 max-w-xl">
                                {slide.title}
                            </h2>
                            <p className="text-zinc-350 text-xs md:text-sm font-light max-w-md mb-6 leading-relaxed">
                                {slide.subtitle}
                            </p>
                            <div className="flex items-center space-x-5">
                                <button
                                    onClick={() => onNavigate(slide.link)}
                                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition flex items-center space-x-2"
                                >
                                    <span>{slide.ctaText}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                                <span className="text-[10px] text-zinc-550 border-l border-zinc-800 pl-4 font-semibold uppercase">{slide.highlight}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </section>

            {/* 2. FOUR OVERLAYPING SHOPPING CARTS GRID (Directly below/overlapping Banner) */}
            <section className="relative max-w-[1600px] mx-auto px-4 lg:px-6 z-30 -mt-20 lg:-mt-28 mb-12">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                    {/* Grid Card 1: Top Smartphones & Gear */}
                    <div className="bg-[#111111] border border-zinc-850 p-5 rounded-2xl flex flex-col justify-between shadow-2xl hover:border-zinc-800 transition">
                        <div>
                            <h3 className="text-sm font-black text-rose-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                                <span>Luxury Smart Phones</span>
                                <span className="text-[9px] bg-red-950 text-red-400 px-2 py-0.5 rounded font-black">SAVE 20%</span>
                            </h3>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div onClick={() => onNavigate('product/iphone-15-pro-max-titanium')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">iPhone 15 Pro Max</span>
                                </div>
                                <div onClick={() => onNavigate('product/apple-watch-ultra-2')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Watch Ultra 2</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=laptops')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">MacBook Pro 16</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=audio')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Airpods Pro 2</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => onNavigate('search?category=smartphones')} className="text-xxs font-extrabold text-violet-400 hover:text-white transition tracking-widest uppercase text-left">View Apple Catalog →</button>
                    </div>

                    {/* Grid Card 2: High Performance Audio */}
                    <div className="bg-[#111111] border border-zinc-850 p-5 rounded-2xl flex flex-col justify-between shadow-2xl hover:border-zinc-800 transition">
                        <div>
                            <h3 className="text-sm font-black text-violet-400 uppercase tracking-widest mb-3 flex items-center justify-between">
                                <span>High-End Sound Systems</span>
                                <span className="text-[9px] bg-violet-950/20 text-violet-400 px-2 py-0.5 rounded font-black">70% OFF</span>
                            </h3>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div onClick={() => onNavigate('product/sony-wh1000xm5')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Sony WH-1000XM5</span>
                                </div>
                                <div onClick={() => onNavigate('product/bose-quietcomfort-ultra')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Bose QC Ultra</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=audio')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">JBL Portable Speaker</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=audio')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Sony WF-C700 Buds</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => onNavigate('search?category=audio')} className="text-xxs font-extrabold text-violet-400 hover:text-white transition tracking-widest uppercase text-left">View Audio Gear →</button>
                    </div>

                    {/* Grid Card 3: Advanced Gaming Zone */}
                    <div className="bg-[#111111] border border-zinc-850 p-5 rounded-2xl flex flex-col justify-between shadow-2xl hover:border-zinc-800 transition">
                        <div>
                            <h3 className="text-sm font-black text-pink-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                                <span>Advanced Gaming Zone</span>
                                <span className="text-[9px] bg-pink-950/20 text-pink-400 px-2 py-0.5 rounded font-black">TOP PICKS</span>
                            </h3>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div onClick={() => onNavigate('product/asus-rog-ally-amd-z1-extreme')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">ROG Ally Console</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=gaming')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Mechanical KB</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=gaming')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Wireless Mouse</span>
                                </div>
                                <div onClick={() => onNavigate('search?category=gaming')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Curve OLED Monitor</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => onNavigate('search?category=gaming')} className="text-xxs font-extrabold text-violet-400 hover:text-white transition tracking-widest uppercase text-left">View Gaming setups →</button>
                    </div>

                    {/* Grid Card 4: Appliances & Comfort */}
                    <div className="bg-[#111111] border border-zinc-850 p-5 rounded-2xl flex flex-col justify-between shadow-2xl hover:border-zinc-800 transition">
                        <div>
                            <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest mb-3 flex items-center justify-between">
                                <span>Appliances & Comfort</span>
                                <span className="text-[9px] bg-blue-950/20 text-blue-400 px-2 py-0.5 rounded font-black">EMI IS AVAILABLE</span>
                            </h3>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div onClick={() => onNavigate('search?q=air+conditioner')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Smart Air Cond</span>
                                </div>
                                <div onClick={() => onNavigate('search?q=refrigerator')} className="bg-[#18181B] border border-zinc-855 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1571175482276-88004b7be864?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Double Door Fridge</span>
                                </div>
                                <div onClick={() => onNavigate('search?q=microwave')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Digital Microwave</span>
                                </div>
                                <div onClick={() => onNavigate('search?q=washing+machine')} className="bg-[#18181B] border border-zinc-850 p-2 rounded-xl group cursor-pointer hover:bg-zinc-950 transition">
                                    <img src="https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=200&fit=crop" className="w-full h-20 object-cover rounded-lg group-hover:scale-102 transition" />
                                    <span className="block text-[10px] text-zinc-400 font-bold mt-1 text-center truncate">Washing Machine</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => onNavigate('search?category=home')} className="text-xxs font-extrabold text-violet-400 hover:text-white transition tracking-widest uppercase text-left">View Home Appliances →</button>
                    </div>

                </div>
            </section>

            {/* 3. FLASH DEALS SLIDER WITH COUNTDOWN TIMER */}
            <section className="max-w-[1600px] mx-auto px-4 lg:px-6 mb-12">
                <div className="bg-gradient-to-r from-zinc-900 via-[#111111] to-[#18181B] border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col lg:flex-row items-center gap-8 justify-between">
                    <div className="shrink-0 flex items-center space-x-4 max-w-sm">
                        <div className="p-3 bg-red-650/15 border border-red-500/25 rounded-2xl text-red-500">
                            <Zap className="w-8 h-8 animate-pulse" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center space-x-1.5">
                                <span>Flash Deals of the Day</span>
                            </h3>
                            <p className="text-zinc-500 text-xs mt-1">Get custom savings before stock sells node out.</p>

                            {/* Live Clock Simulator */}
                            <div className="flex items-center space-x-2 mt-3 font-mono text-zinc-200">
                                <Clock className="w-3.5 h-3.5 text-zinc-550" />
                                <span className="bg-zinc-950 text-rose-500 px-2 py-0.5 rounded text-xs font-bold border border-zinc-850">
                                    {String(timeLeft.hours).padStart(2, '0')}h
                                </span>
                                <span>:</span>
                                <span className="bg-zinc-950 text-rose-500 px-2 py-0.5 rounded text-xs font-bold border border-zinc-850">
                                    {String(timeLeft.minutes).padStart(2, '0')}m
                                </span>
                                <span>:</span>
                                <span className="bg-zinc-950 text-rose-500 px-2 py-0.5 rounded text-xs font-bold border border-zinc-850 animate-ping-slow">
                                    {String(timeLeft.seconds).padStart(2, '0')}s
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Horizontal scroll deals list */}
                    <div className="flex-1 w-full flex space-x-5 overflow-x-auto pb-3 pt-1 scrollbar-thin">
                        {[
                            { name: 'Sony WH-1000XM5', price: 29990, old: 34990, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&fit=crop', off: '14%', sku: 'SN-WH5-BLK', id: 'prod-sonywh1000', slug: 'sony-wh1000xm5' },
                            { name: 'ROG Ally AMD Z1', price: 59990, old: 79990, image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=300&fit=crop', off: '25%', sku: 'ASU-ROG-ALLY-Z1E', id: 'prod-rogallyz1', slug: 'asus-rog-ally-amd-z1-extreme' },
                            { name: 'Bose QC Immersive', price: 35900, old: 39900, image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=300&fit=crop', off: '10%', sku: 'BS-QC-ULTRA', id: 'prod-boseqcultra', slug: 'bose-quietcomfort-ultra' }
                        ].map((deal, i) => (
                            <div
                                key={i}
                                onClick={() => onNavigate(`product/${deal.slug || deal.id}`)}
                                className="bg-zinc-950 shrink-0 w-56 border border-zinc-850 p-3.5 rounded-xl hover:border-zinc-700 transition duration-300 cursor-pointer flex flex-col justify-between"
                            >
                                <div>
                                    <div className="relative w-full h-28 rounded-lg overflow-hidden bg-[#111111] mb-2.5">
                                        <span className="absolute top-1.5 left-1.5 bg-pink-600 text-[9px] font-black px-1.5 py-0.5 rounded text-white shadow">
                                            -{deal.off}
                                        </span>
                                        <img src={deal.image} className="w-full h-full object-cover" />
                                    </div>
                                    <h4 className="text-xs font-bold text-zinc-300 line-clamp-1">{deal.name}</h4>
                                    <div className="flex items-center space-x-2 mt-1.5">
                                        <span className="text-sm font-black text-white">&#8377;{deal.price.toLocaleString()}</span>
                                        <span className="text-zinc-500 line-through text-[10px]">&#8377;{deal.old.toLocaleString()}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={async (e) => {
                                        e.stopPropagation();
                                        await addItem({
                                            productId: deal.id,
                                            variantId: null,
                                            name: deal.name,
                                            price: deal.price,
                                            image: deal.image,
                                            sku: deal.sku
                                        });
                                        setMiniCartOpen(true);
                                    }}
                                    className="w-full py-1.5 bg-[#18181B] hover:bg-zinc-800 text-[10px] font-black tracking-wide rounded-md border border-zinc-800 hover:text-white transition mt-3 flex items-center justify-center space-x-1"
                                >
                                    <ShoppingCart className="w-3 h-3" />
                                    <span>ADD TO CART</span>
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. MAIN PRODUCTS SECTION (GIGATIC MARKETPLACE DISCOVERY GRID) */}
            <section className="max-w-[1600px] mx-auto px-4 lg:px-6 grid grid-cols-1 xl:grid-cols-4 gap-8">

                {/* Left Side: Advanced Filters & Promo Ads */}
                <div className="space-y-6 hidden xl:block z-20">
                    {/* Live Statistics */}
                    <div className="bg-[#111111] border border-zinc-850 p-5 rounded-2xl">
                        <h4 className="text-xs font-black text-white uppercase tracking-widest mb-4 flex items-center space-x-2">
                            <Shield className="w-4 h-4 text-violet-400" />
                            <span>Security Gateways</span>
                        </h4>
                        <div className="space-y-3.5 text-xxs font-medium text-zinc-450">
                            <div className="flex items-center space-x-2.5">
                                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>MySQL Database Encrypted Nodes</span>
                            </div>
                            <div className="flex items-center space-x-2.5">
                                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>Payment verification (Stripe/Razorpay API)</span>
                            </div>
                            <div className="flex items-center space-x-2.5">
                                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                <span>JWT Credentials RBAC Security Layer</span>
                            </div>
                        </div>
                    </div>

                    {/* Promo display block */}
                    <div className="bg-gradient-to-br from-indigo-950/20 to-pink-950/25 border border-zinc-800 p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden h-72">
                        <div className="absolute top-1/4 right-[2%] w-[120px] h-[120px] bg-violet-600/10 rounded-full blur-2xl pointer-events-none" />
                        <div>
                            <h4 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-indigo-400 uppercase leading-none mb-1">
                                AI Assistant
                            </h4>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Instant Chatbot Analysis</p>
                            <p className="text-[11px] text-zinc-400 font-light mt-3 leading-relaxed">
                                Copy item references or type specifications into the chatbot page to get aggregated summaries.
                            </p>
                        </div>
                        <button
                            onClick={() => onNavigate('ai-assistant')}
                            className="w-fit py-2 px-4 bg-zinc-900 border border-zinc-800 text-[10px] font-black tracking-widest text-[#7C3AED] hover:text-white rounded-lg transition"
                        >
                            CHAT NOW
                        </button>
                    </div>
                </div>

                {/* Right Side: Gigantic Products Grid */}
                <div className="xl:col-span-3 space-y-8">

                    {/* Header bar controls */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-zinc-850 pb-5 gap-3">
                        <div>
                            <h2 className="text-xl font-black text-white tracking-tight flex items-center space-x-2">
                                <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" />
                                <span>
                                    {(() => {
                                        if (!currentRoute || !currentRoute.startsWith('search?')) {
                                            return 'Recommended & Best Sellers';
                                        }
                                        const params = new URLSearchParams(currentRoute.substring(currentRoute.indexOf('?') + 1));
                                        const q = params.get('q') || params.get('query');
                                        const cat = params.get('category');
                                        const promo = params.get('promo');
                                        if (q) return `Search Results for "${q}"`;
                                        if (cat) return `Category: ${cat.charAt(0).toUpperCase() + cat.slice(1)}`;
                                        if (promo === 'deals') return `🔥 Special Deals of the Day`;
                                        if (promo === 'new') return `✨ New Arrivals`;
                                        if (promo === 'best') return `🏆 Best Sellers`;
                                        return 'Search Results';
                                    })()}
                                </span>
                            </h2>
                            <p className="text-zinc-550 text-xs mt-1">
                                {currentRoute?.startsWith('search?')
                                    ? 'Showing active matches matching your request'
                                    : 'Showing 15 premium specifications catalogued from verified stores.'
                                }
                            </p>
                        </div>

                        {/* Category selection bar */}
                        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-[600px] scrollbar-thin">
                            {['all', ...Array.from(new Set(products.map(p => p.category?.slug).filter(Boolean)))].map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black tracking-widest uppercase transition whitespace-nowrap ${(selectedCategory === cat || (cat === 'all' && selectedCategory === 'electronics'))
                                        ? 'bg-gradient-to-r from-violet-600 to-pink-650 text-white shadow-lg scale-102'
                                        : 'bg-zinc-900/60 hover:bg-zinc-850 text-zinc-450 hover:text-zinc-200 border border-zinc-850'
                                        }`}
                                >
                                    {cat === 'all' ? 'ALL' : cat.replace('-', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-[#111111] border border-zinc-850 rounded-2xl p-5 h-[400px] flex flex-col justify-between" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {products
                                .filter(p => {
                                    if (currentRoute && currentRoute.startsWith('search?')) {
                                        const params = new URLSearchParams(currentRoute.substring(currentRoute.indexOf('?') + 1));
                                        const q = params.get('q') || params.get('query') || '';
                                        const cat = params.get('category') || '';
                                        const promo = params.get('promo') || '';

                                        if (q) {
                                            const matchName = p.name.toLowerCase().includes(q.toLowerCase());
                                            const matchDesc = p.description.toLowerCase().includes(q.toLowerCase());
                                            const matchBrand = p.brand?.name?.toLowerCase().includes(q.toLowerCase());
                                            let matchCatName = false;
                                            if (typeof p.category === 'string') {
                                                matchCatName = (p.category as any).toLowerCase().includes(q.toLowerCase());
                                            } else if ((p.category as any)?.name) {
                                                matchCatName = (p.category as any).name.toLowerCase().includes(q.toLowerCase());
                                            }
                                            if (!matchName && !matchDesc && !matchBrand && !matchCatName) return false;
                                        }
                                        if (cat && cat !== 'all') {
                                            const reqCat = cat.toLowerCase();
                                            const prodCat = typeof p.category === 'string' ? (p.category as any).toLowerCase() : ((p.category as any)?.slug?.toLowerCase() || '');
                                            const prodCatName = typeof p.category === 'string' ? (p.category as any).toLowerCase() : ((p.category as any)?.name?.toLowerCase() || '');
                                            const isMobilesMatch = (reqCat === 'mobiles' || reqCat === 'smartphones') && (prodCat === 'mobiles' || prodCat === 'smartphones' || prodCatName === 'mobiles' || prodCatName === 'smartphones');
                                            if (prodCat !== reqCat && prodCatName !== reqCat && !isMobilesMatch) return false;
                                        }
                                        if (promo === 'deals' && !p.compareAtPrice) return false;
                                        return true;
                                    }
                                    // Home page: respect local selectedCategory filter
                                    if (selectedCategory !== 'all') {
                                        const reqCat = selectedCategory.toLowerCase();
                                        const prodCat = typeof p.category === 'string' ? (p.category as any).toLowerCase() : ((p.category as any)?.slug?.toLowerCase() || '');
                                        const prodCatName = typeof p.category === 'string' ? (p.category as any).toLowerCase() : ((p.category as any)?.name?.toLowerCase() || '');
                                        const isMobilesMatch = (reqCat === 'mobiles' || reqCat === 'smartphones') && (prodCat === 'mobiles' || prodCat === 'smartphones' || prodCatName === 'mobiles' || prodCatName === 'smartphones');
                                        if (prodCat !== reqCat && prodCatName !== reqCat && !isMobilesMatch) return false;
                                    }
                                    return true;
                                })
                                .map((p) => {
                                    const disc = getDiscountPercentage(p.price, p.compareAtPrice);
                                    return (
                                        <div
                                            key={p.id}
                                            onClick={() => onNavigate(`product/${p.slug}`)}
                                            className="bg-[#111111] border border-zinc-850 hover:border-zinc-700/80 rounded-2xl p-4.5 transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-2xl cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                                        >
                                            {/* Badges bar */}
                                            <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                                                {disc > 0 ? (
                                                    <span className="bg-pink-600 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-md">
                                                        {disc}% OFF
                                                    </span>
                                                ) : (
                                                    <span className="bg-violet-600 text-white text-[9px] font-black px-2 py-0.5 rounded shadow-md">
                                                        PRIME
                                                    </span>
                                                )}
                                                <button
                                                    onClick={async (e) => {
                                                        e.stopPropagation();
                                                        const token = localStorage.getItem('viscart_token');
                                                        if (!token) { onNavigate('auth'); return; }
                                                        try {
                                                            await fetch(`${API_BASE}/api/v1/wishlist/toggle`, {
                                                                method: 'POST',
                                                                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                                                                body: JSON.stringify({ productId: p.id })
                                                            });
                                                        } catch { }
                                                    }}
                                                    className="p-1.5 rounded-full bg-zinc-950/80 border border-white/5 hover:border-pink-500 text-zinc-400 hover:text-pink-500 transition shadow"
                                                >
                                                    <Heart className="w-3.5 h-3.5" />
                                                </button>
                                            </div>

                                            {/* Product Layout details */}
                                            <div>
                                                {/* Image Container */}
                                                <div className="relative w-full h-44 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-850 mb-3.5 flex items-center justify-center">
                                                    <img
                                                        src={p.images[0]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&fit=crop'}
                                                        alt={p.name}
                                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    />
                                                </div>

                                                {/* Rating & Brand */}
                                                <div className="flex items-center justify-between mt-1 text-[10px]">
                                                    <span className="text-zinc-550 font-bold uppercase tracking-widest">{p.brand?.name || 'GENERIC'}</span>
                                                    <div className="flex items-center space-x-1">
                                                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                                        <span className="text-zinc-200 font-bold text-xxs">{p.rating}</span>
                                                        <span className="text-zinc-550">({p.reviewsCount})</span>
                                                    </div>
                                                </div>

                                                {/* Product Name */}
                                                <h3 className="font-extrabold text-sm text-zinc-150 group-hover:text-white transition mt-1.5 line-clamp-1">
                                                    {p.name}
                                                </h3>

                                                {/* Short AI review summary */}
                                                {p.aiSummary && (
                                                    <div className="mt-2 p-2 bg-gradient-to-r from-violet-950/15 to-pink-950/15 border border-violet-850/10 rounded-lg text-xxs text-zinc-400 leading-normal font-light">
                                                        <span className="text-violet-400 font-extrabold block mb-0.5">🧠 AI Analysis Summary</span>
                                                        {p.aiSummary}
                                                    </div>
                                                )}

                                                {/* Delivery Estimate */}
                                                <div className="mt-3.5 flex items-center space-x-1.5 text-xxs font-medium text-zinc-450">
                                                    <Truck className="w-3.5 h-3.5 text-semibold text-emerald-500" />
                                                    <span>Free Delivery: <strong className="text-zinc-300 font-bold">{p.deliveryDate || 'Tomorrow 10 AM'}</strong></span>
                                                </div>
                                            </div>

                                            {/* Price & Cart CTA */}
                                            <div className="mt-5 pt-3.5 border-t border-zinc-850 flex items-center justify-between">
                                                <div>
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-base font-black text-white">&#8377;{p.price.toLocaleString()}</span>
                                                        {p.compareAtPrice && (
                                                            <span className="text-zinc-500 line-through text-xs">
                                                                &#8377;{p.compareAtPrice.toLocaleString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {p.emiStarts && (
                                                        <span className="text-[10px] text-zinc-500 block mt-0.5">
                                                            EMI from <strong className="text-zinc-400 font-bold">{p.emiStarts}</strong>
                                                        </span>
                                                    )}
                                                </div>

                                                <button
                                                    onClick={(e) => handleAddToCart(e, p)}
                                                    className="px-3.5 py-2.5 bg-zinc-950 hover:bg-zinc-850 text-xxs font-extrabold tracking-widest text-[#7C3AED] hover:text-white rounded-lg border border-zinc-850 transition flex items-center space-x-1.5"
                                                >
                                                    <ShoppingCart className="w-3.5 h-3.5" />
                                                    <span>ADD</span>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
