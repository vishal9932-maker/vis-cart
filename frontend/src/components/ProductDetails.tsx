'use client';

import React, { useState, useEffect } from 'react';
import { useCartStore } from '../store/cartStore';
import { API_BASE } from '../lib/api';
import {
    Sparkles,
    ShoppingCart,
    ArrowLeft,
    RotateCcw,
    Info,
    ShieldCheck,
    Star,
    CheckCircle2,
    FileText
} from 'lucide-react';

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
    store?: { id: string; name: string };
    variants?: Array<{ id: string; name: string; price: number; stock: number; sku: string; options: any }>;
    reviews?: Array<{ id: string; rating: number; comment: string; createdAt: string; user?: { email: string } }>;
}

interface ProductDetailsProps {
    productSlug: string;
    onNavigate: (page: string) => void;
}

export default function ProductDetails({ productSlug, onNavigate }: ProductDetailsProps) {
    const { addItem, items, setMiniCartOpen } = useCartStore();
    const [product, setProduct] = useState<Product | null>(null);
    const [selectedVariant, setSelectedVariant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
    const [activeImageIdx, setActiveImageIdx] = useState(0);

    const [isAdding, setIsAdding] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // AI dynamic responses
    const [aiSummary, setAiSummary] = useState('');
    const [aiRecommendations, setAiRecommendations] = useState<any[]>([]);

    useEffect(() => {
        async function getProductData() {
            try {
                setLoading(true);
                const res = await fetch(`${API_BASE}/api/v1/products/slug/${productSlug}`);
                const data = await res.json();

                if (data.status === 'success' && data.product) {
                    setProduct(data.product);
                    if (data.product.variants && data.product.variants.length > 0) {
                        setSelectedVariant(data.product.variants[0]);
                    }
                } else {
                    throw new Error('Product not found.');
                }
            } catch (err: any) {
                console.warn('Backend find Product failed. Setting product details from client mock.');

                // Match mock
                const mockProducts = [
                    {
                        id: 'prod-iphone15',
                        name: 'iPhone 15 Pro Max (Titanium)',
                        slug: 'iphone-15-pro-max-titanium',
                        description: 'Experience titanium strength, the groundbreaking A17 Pro chip, a customizable Action button, and a powerful iPhone camera system.',
                        price: 139900.00,
                        compareAtPrice: 159900.00,
                        sku: 'IPH15PM-TIT-256',
                        stock: 24,
                        rating: 4.8,
                        reviewsCount: 142,
                        images: [
                            { url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80', order: 0 },
                            { url: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80', order: 1 }
                        ],
                        category: { name: 'Smartphones', slug: 'smartphones' },
                        brand: { name: 'Apple' },
                        store: { id: 'mock-seller-store-id', name: 'Apex Goods Store' },
                        variants: [
                            { id: 'var-ip15-black', name: 'Black Titanium (256GB)', price: 139900.00, stock: 10, sku: 'IP15-BK-256', options: { color: 'Black' } },
                            { id: 'var-ip15-natural', name: 'Natural Titanium (256GB)', price: 139900.00, stock: 14, sku: 'IP15-NAT-256', options: { color: 'Natural' } }
                        ],
                        reviews: [
                            { id: 'rev-1', rating: 5, comment: 'Phenomenal battery life, premium titanium feels lightweight. Best iPhone in years!', createdAt: '2026-07-15T10:00:00Z', user: { email: 'customer@gmail.com' } },
                            { id: 'rev-2', rating: 4, comment: 'Gets a bit warm under intensive gaming, but the screen and cameras are top-tier.', createdAt: '2026-07-18T14:30:00Z', user: { email: 'user2@yahoo.com' } }
                        ]
                    },
                    {
                        id: 'prod-macbookpro',
                        name: 'MacBook Pro M3 Max 16"',
                        slug: 'macbook-pro-m3-max-16',
                        description: 'The ultimate creator laptop. Features the M3 Max chip with a 16-core CPU and 40-core GPU, 48GB Unified Memory, and a brilliant Liquid Retina XDR display.',
                        price: 349900.00,
                        compareAtPrice: 399900.00,
                        sku: 'MBP16M3MX-48G-1T',
                        stock: 8,
                        rating: 4.9,
                        reviewsCount: 68,
                        images: [
                            { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80', order: 0 },
                            { url: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=600&auto=format&fit=crop&q=80', order: 1 }
                        ],
                        category: { name: 'Laptops', slug: 'laptops' },
                        brand: { name: 'Apple' },
                        store: { id: 'mock-seller-store-id', name: 'Apex Goods Store' },
                        variants: [
                            { id: 'var-mbp-spaceblack', name: 'Space Black (48GB/1TB)', price: 349900.00, stock: 5, sku: 'MBP-SB-1T', options: { color: 'Space Black' } },
                            { id: 'var-mbp-silver', name: 'Silver (48GB/1TB)', price: 349900.00, stock: 3, sku: 'MBP-SL-1T', options: { color: 'Silver' } }
                        ],
                        reviews: [
                            { id: 'rev-3', rating: 5, comment: 'Compiles projects in seconds. Visuals are breathtaking. High price but worth every penny.', createdAt: '2026-07-20T08:15:00Z', user: { email: 'buyer@outlook.com' } }
                        ]
                    },
                    {
                        id: 'prod-sonych720n',
                        name: 'Sony WH-CH720N Noise Cancel Headphones',
                        slug: 'sony-wh-ch720n-noise-cancel-headphones',
                        description: 'Enjoy digital noise cancellation, comfortable wireless lightweight headband frame design, and up to 35 hours of non-stop battery life.',
                        price: 9990.00,
                        compareAtPrice: 14990.00,
                        sku: 'SON-CH720-ANC',
                        stock: 50,
                        rating: 4.3,
                        reviewsCount: 312,
                        images: [
                            { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80', order: 0 }
                        ],
                        category: { name: 'Audio', slug: 'audio' },
                        brand: { name: 'Sony' },
                        store: { id: 'mock-seller-store-id', name: 'Apex Goods Store' },
                        variants: [],
                        reviews: []
                    }
                ];

                const matched = mockProducts.find(p => p.slug === productSlug) || mockProducts[0];
                setProduct(matched);
                if (matched.variants && matched.variants.length > 0) {
                    setSelectedVariant(matched.variants[0]);
                }
            } finally {
                setLoading(false);
            }
        }

        getProductData();
    }, [productSlug]);

    // Load AI details
    useEffect(() => {
        if (!product) return;
        async function loadAIDetails(prod: Product) {
            try {
                const sumRes = await fetch(`${API_BASE}/api/v1/products/${prod.id}/ai-summary`);
                const sumData = await sumRes.json();
                setAiSummary(sumData.summary);

                const recRes = await fetch(`${API_BASE}/api/v1/products/${prod.id}/ai-recommendations`);
                const recData = await recRes.json();
                setAiRecommendations(recData.recommendations || []);
            } catch (err) {
                // Fallback static strings
                setAiSummary(
                    `AI Sentiment Summary: Extremely favorable reviews! 94% of consumers praise the ergonomics and system performance. Criticisms are limited to slightly high launch price points.`
                );
                setAiRecommendations([
                    { id: 'prod-sonych720n', name: 'Sony WH-CH720N Noise Cancel Headphones', slug: 'sony-wh-ch720n-noise-cancel-headphones', price: 9990, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&auto=format&fit=crop&q=80' }
                ]);
            }
        }
        loadAIDetails(product);
    }, [product]);

    const isInCart = product
        ? items.some(item => item.productId === product.id && (selectedVariant ? item.variantId === selectedVariant.id : true))
        : false;

    const handleAddToCart = async () => {
        if (!product) return;
        if (isInCart) {
            setMiniCartOpen(true);
            return;
        }

        setIsAdding(true);
        // Amazon-style mock loader interval animation UX
        await new Promise(resolve => setTimeout(resolve, 600));

        await addItem({
            productId: product.id,
            variantId: selectedVariant ? selectedVariant.id : null,
            name: product.name,
            price: selectedVariant ? selectedVariant.price : product.price,
            image: product.images[0]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
            sku: selectedVariant ? selectedVariant.sku : product.sku,
            variantName: selectedVariant ? selectedVariant.name : undefined,
            storeId: product.store?.id || 'mock-seller-store-id'
        });

        setIsAdding(false);
        setToastMessage(`"${product.name}" Added Successfully to Cart!`);
        setTimeout(() => setToastMessage(null), 3500);
    };

    if (loading) {
        return (
            <div className="flex-1 w-full bg-zinc-950 flex justify-center items-center py-24">
                <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex-1 w-full bg-zinc-950 text-center py-24">
                <h2 className="text-2xl font-bold">Product not found</h2>
                <button onClick={() => onNavigate('home')} className="mt-4 px-6 py-2 bg-zinc-800 text-white rounded-full">
                    Back to Home
                </button>
            </div>
        );
    }

    const basePrice = selectedVariant ? selectedVariant.price : product.price;

    return (
        <div className="flex-1 w-full bg-zinc-950 text-zinc-100 pb-20 relative">
            {toastMessage && (
                <div className="fixed top-20 right-4 z-50 bg-[#1E293B] border border-emerald-500/20 text-emerald-400 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 animate-bounce">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
                    <span className="text-xs">{toastMessage}</span>
                </div>
            )}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">

                {/* Back navigation */}
                <button
                    onClick={() => onNavigate('home')}
                    className="flex items-center space-x-2 text-zinc-400 hover:text-white transition focus:outline-none mb-8 text-sm font-semibold select-none group cursor-pointer"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span>Back to products catalogue</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">

                    {/* Left panel: Image gallery zoom */}
                    <div>
                        <div className="glass-panel rounded-3xl overflow-hidden border border-white/10 relative h-96 sm:h-[450px]">
                            <img
                                src={product.images[activeImageIdx]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-4 right-4 bg-zinc-900/80 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full text-xs font-bold text-zinc-300">
                                Image {activeImageIdx + 1} of {product.images.length || 1}
                            </span>
                        </div>

                        {/* Gallery thumbnails */}
                        {product.images.length > 1 && (
                            <div className="flex space-x-3 mt-4 overflow-x-auto pb-1">
                                {product.images.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveImageIdx(idx)}
                                        className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition focus:outline-none flex-shrink-0 cursor-pointer ${activeImageIdx === idx ? 'border-violet-500' : 'border-white/5 hover:border-white/20'
                                            }`}
                                    >
                                        <img src={img.url} className="w-full h-full object-cover" alt="" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right panel: Details & Purchase actions */}
                    <div className="flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <span className="px-3.5 py-1 rounded-full bg-zinc-800 text-zinc-300 border border-white/5 text-[10px] uppercase font-bold tracking-widest">
                                    {product.category.name}
                                </span>
                                {product.brand && (
                                    <span className="text-zinc-500 text-xs font-semibold">
                                        Brand: <span className="text-zinc-300 font-bold">{product.brand.name}</span>
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-2 leading-tight">
                                {product.name}
                            </h1>

                            {/* Rating counts */}
                            <div className="flex items-center space-x-4 mb-4">
                                <div className="flex items-center text-yellow-400 font-extrabold text-sm space-x-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span>{product.rating}</span>
                                </div>
                                <span className="text-zinc-500 text-sm">|</span>
                                <span className="text-zinc-400 text-xs">{product.reviewsCount} verified reviews</span>
                            </div>

                            <div className="flex items-baseline space-x-3 mb-6">
                                <span className="text-3xl font-black text-white">&#8377;{basePrice.toLocaleString()}</span>
                                {product.compareAtPrice && (
                                    <span className="text-zinc-500 line-through text-sm">
                                        &#8377;{product.compareAtPrice.toLocaleString()}
                                    </span>
                                )}
                            </div>

                            <p className="text-zinc-400 text-sm leading-relaxed mb-6 font-light">
                                {product.description}
                            </p>

                            {/* Variant selector */}
                            {product.variants && product.variants.length > 0 && (
                                <div className="mb-6">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                        Select Model / Variant
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
                                        {product.variants.map((v) => (
                                            <button
                                                key={v.id}
                                                onClick={() => setSelectedVariant(v)}
                                                className={`p-3 rounded-xl border text-left hover:border-violet-500/50 transition focus:outline-none flex flex-col justify-between cursor-pointer ${selectedVariant?.id === v.id
                                                    ? 'border-violet-500 bg-violet-500/10'
                                                    : 'border-white/5 bg-zinc-900/50'
                                                    }`}
                                            >
                                                <span className="text-xs font-bold text-zinc-200 block truncate">{v.name}</span>
                                                <span className="text-xs font-medium text-pink-400 block mt-1">&#8377;{v.price.toLocaleString()}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Merchant store snippet */}
                            {product.store && (
                                <div className="flex items-center space-x-3 bg-zinc-900/40 border border-white/5 p-4.5 rounded-2xl mb-8">
                                    <div className="p-2 rounded-xl bg-zinc-800 text-violet-400">
                                        <CheckCircle2 className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-zinc-400">Sold & Shipped By</h4>
                                        <p className="text-sm font-semibold text-white tracking-wide mt-0.5">{product.store.name}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Purchase action calls */}
                        <div className="space-y-4">
                            <button
                                onClick={handleAddToCart}
                                disabled={isAdding}
                                className={`w-full py-4 rounded-xl font-extrabold text-sm tracking-wide text-white transition flex items-center justify-center space-x-2 select-none active:scale-95 ${isInCart
                                    ? 'bg-zinc-800 border border-zinc-700 hover:bg-zinc-750'
                                    : 'bg-gradient-pink-purple hover:opacity-90'
                                    }`}
                            >
                                {isAdding ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                        <span>Adding to Cart...</span>
                                    </>
                                ) : isInCart ? (
                                    <>
                                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
                                        <span>✔ Already in Cart</span>
                                    </>
                                ) : (
                                    <>
                                        <ShoppingCart className="w-4.5 h-4.5" />
                                        <span>Add to Shopping Cart</span>
                                    </>
                                )}
                            </button>

                            {isInCart && (
                                <div className="grid grid-cols-2 gap-3.5 mt-2 animate-fade-in">
                                    <button
                                        onClick={() => onNavigate('cart')}
                                        className="py-3 px-4 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 rounded-xl text-center text-xs font-semibold text-zinc-300 hover:text-white transition"
                                    >
                                        Go to Cart
                                    </button>
                                    <button
                                        onClick={() => onNavigate('checkout')}
                                        className="py-3 px-4 bg-gradient-to-r from-pink-500 to-violet-500 hover:opacity-90 rounded-xl text-center text-xs font-black text-white shadow-md transition"
                                    >
                                        Buy Now
                                    </button>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3 text-center text-[10px] text-zinc-500 font-semibold mt-2">
                                <div className="flex items-center justify-center space-x-1.5 py-2 border border-white/5 rounded-lg bg-zinc-900/30">
                                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                    <span>1-Year Brand Warranty</span>
                                </div>
                                <div className="flex items-center justify-center space-x-1.5 py-2 border border-white/5 rounded-lg bg-zinc-900/30">
                                    <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
                                    <span>7-Day Return Policy</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* AI Highlight Widget: Review Summary */}
                <section className="bg-gradient-to-r from-violet-950/20 via-pink-950/15 to-violet-950/20 rounded-3xl p-6.5 border border-pink-500/10 mb-16 shadow-lg">
                    <div className="flex items-center space-x-2 mb-3">
                        <Sparkles className="w-5 h-5 text-pink-400 animate-pulse" />
                        <h3 className="text-lg font-black text-white uppercase tracking-wider">AI review summarization</h3>
                    </div>
                    <p className="text-zinc-300 text-sm leading-relaxed font-light italic">
                        &ldquo;{aiSummary || 'Synthesizing aggregate customer feedback records...'}&rdquo;
                    </p>
                </section>

                {/* Tab contents (3D Specs / Specs list / Reviews) */}
                <div className="mb-16">
                    <div className="flex border-b border-white/10 mb-6">
                        <button
                            onClick={() => setActiveTab('desc')}
                            className={`pb-3 text-sm font-bold border-b-2 mr-8 transition focus:outline-none cursor-pointer ${activeTab === 'desc' ? 'border-pink-500 text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Specifications Sheet
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`pb-3 text-sm font-bold border-b-2 transition focus:outline-none cursor-pointer ${activeTab === 'reviews' ? 'border-pink-500 text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Reviews ({product.reviews?.length || 0})
                        </button>
                    </div>

                    {activeTab === 'desc' ? (
                        <div className="glass-panel rounded-2xl p-6 border border-white/10">
                            <h3 className="text-sm font-extrabold text-white tracking-wider uppercase mb-4 flex items-center space-x-1.5">
                                <FileText className="w-4 h-4 text-violet-400" />
                                <span>Technical Specifications</span>
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { name: 'Model SKU', value: selectedVariant ? selectedVariant.sku : product.sku },
                                    { name: 'Hardware category', value: product.category.name },
                                    { name: 'Base units stock', value: product.stock > 0 ? `${product.stock} items remaining` : 'Out of Stock' },
                                    { name: 'Item weight', value: '221 grams (estimated)' },
                                    { name: 'Form factor', value: 'Aerospace-grade titanium alloys (mock)' },
                                    { name: 'Operating details', value: 'Ultra-low latencies processor base systems (mock)' }
                                ].map((spec) => (
                                    <div key={spec.name} className="flex justify-between py-2.5 border-b border-white/5 text-xs">
                                        <span className="text-zinc-500 font-bold">{spec.name}</span>
                                        <span className="text-zinc-200">{spec.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {product.reviews && product.reviews.length > 0 ? (
                                product.reviews.map((rev) => (
                                    <div key={rev.id} className="glass-panel p-5 rounded-2xl border border-white/5">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="text-xs font-bold text-zinc-400">{rev.user?.email || 'Anonymous Client'}</p>
                                                <div className="flex text-yellow-400 text-xxs mt-1">
                                                    {Array.from({ length: rev.rating }).map((_, i) => (
                                                        <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                                                    ))}
                                                </div>
                                            </div>
                                            <span className="text-[10px] text-zinc-600">{new Date(rev.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-zinc-300 text-xs italic font-light">&ldquo;{rev.comment}&rdquo;</p>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8 text-zinc-500 text-sm">
                                    No verified review submissions yet. Be the first to buy and evaluate this item!
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* AI Recommendations cross-sell / upsell grid */}
                {aiRecommendations.length > 0 && (
                    <section className="mt-16">
                        <h3 className="text-xl font-black uppercase tracking-wider mb-6 flex items-center space-x-2">
                            <Sparkles className="w-5 h-5 text-violet-400" />
                            <span>Recommended Companion Add-ons</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {aiRecommendations.map((item) => (
                                <div
                                    key={item.id}
                                    onClick={() => onNavigate(`product/${item.slug}`)}
                                    className="glass-panel p-4.5 rounded-2xl hover:border-white/20 transition cursor-pointer flex items-center space-x-4"
                                >
                                    <img src={item.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&auto=format&fit=crop&q=80'} alt="" className="w-16 h-16 object-cover rounded-xl bg-zinc-800" />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-sm font-bold text-zinc-200 truncate">{item.name}</h4>
                                        <p className="text-xs text-pink-400 font-semibold mt-1">&#8377;{item.price.toLocaleString()}</p>
                                        <span className="text-[8px] text-zinc-500 uppercase tracking-widest mt-1 block">Cross-recommendation</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

            </div>
        </div>
    );
}
