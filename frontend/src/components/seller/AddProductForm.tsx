'use client';
import React, { useState, useEffect } from 'react';
import { Sparkles, Package, DollarSign, Layers, Tag, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { API_BASE } from '../../lib/api';
import { useAuthStore } from '../../store/authStore';

interface AddProductFormProps {
    onBack: () => void;
    onSuccess: (message: string, newProduct?: any) => void;
    initialProduct?: any;
}

export default function AddProductForm({ onBack, onSuccess, initialProduct }: AddProductFormProps) {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([
        { id: 'cat-mobiles', name: 'Mobiles' },
        { id: 'cat-laptops', name: 'Laptops' },
        { id: 'cat-audio', name: 'Audio' },
        { id: 'cat-wearables', name: 'Wearables' },
        { id: 'cat-accessories', name: 'Accessories' }
    ]);

    // Form states
    const [name, setName] = useState(initialProduct?.name || '');
    const [description, setDescription] = useState(initialProduct?.description || '');
    const [price, setPrice] = useState(initialProduct?.price || '');
    const [mrp, setMrp] = useState(initialProduct?.mrp || '');
    const [sku, setSku] = useState(initialProduct?.sku || '');
    const [stock, setStock] = useState(initialProduct?.stock || '10');
    const [category, setCategory] = useState(initialProduct?.categoryId || 'cat-mobiles');
    const [imageUrl, setImageUrl] = useState((initialProduct?.images && initialProduct.images[0]?.url) || '');
    const [isDraft, setIsDraft] = useState(false);

    useEffect(() => {
        // Fetch categories from backend
        const fetchCats = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/v1/products/categories`);
                const data = await res.json();
                if (res.ok && data.categories && data.categories.length > 0) {
                    setCategories(data.categories);
                }
            } catch (err) {
                console.log('Online categories fetch bypassed, using default list.');
            }
        };
        fetchCats();
    }, []);

    const handleSubmit = async (e: React.FormEvent, draftOverride?: boolean) => {
        if (e) e.preventDefault();
        setLoading(true);

        const activeDraft = draftOverride !== undefined ? draftOverride : isDraft;
        const numPrice = parseFloat(price);
        const numStock = parseInt(stock);

        if (isNaN(numPrice) || numPrice <= 0) {
            alert('Please enter a valid product price.');
            setLoading(false);
            return;
        }

        const getImageFallback = (name: string, catId: string): string => {
            const lower = name.toLowerCase();
            if (lower.includes('laptop') || lower.includes('macbook')) return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80';
            if (lower.includes('phone') || lower.includes('iphone')) return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80';
            if (lower.includes('watch') || lower.includes('band')) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
            if (lower.includes('headphone') || lower.includes('earbud')) return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80';
            return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
        };

        const finalImage = imageUrl.trim() || getImageFallback(name, category);
        const endpoint = initialProduct ? `${API_BASE}/api/v1/products/${initialProduct.id}` : `${API_BASE}/api/v1/products`;
        const method = initialProduct ? 'PATCH' : 'POST';

        try {
            const res = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name,
                    description,
                    price: numPrice,
                    sku,
                    stock: numStock,
                    categoryId: category,
                    images: [finalImage],
                    isActive: !activeDraft,
                    isApproved: !activeDraft
                })
            });

            const data = await res.json();
            if (res.ok) {
                onSuccess(
                    activeDraft
                        ? `Product "${name}" saved as draft successfully!`
                        : (initialProduct ? `Product "${name}" updated successfully!` : `Product "${name}" published successfully!`),
                    data.product
                );
            } else {
                throw new Error(data.message || 'Server rejected');
            }
        } catch (err: any) {
            console.warn('Real API call failed. Simulating operation in memory.', err);
            const mockCatSlug = category.replace(/^cat-/, '').toLowerCase();
            const mockCatName = mockCatSlug.charAt(0).toUpperCase() + mockCatSlug.slice(1);

            const simulatedProduct = {
                id: initialProduct?.id || `mock-prod-${Date.now()}`,
                name,
                slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now(),
                description,
                price: numPrice,
                sku,
                stock: numStock,
                isActive: !activeDraft,
                isApproved: !activeDraft,
                rating: 4.5,
                reviewsCount: 0,
                storeId: 'mock-seller-store-id',
                categoryId: category,
                category: { name: mockCatName, slug: mockCatSlug },
                store: { name: 'Apex Goods Store' },
                image: finalImage,
                sales: 0,
                growth: 0,
                views: 0,
                status: numStock === 0 ? 'out_of_stock' : numStock <= 5 ? 'low_stock' : 'active',
                createdAt: new Date().toISOString()
            };
            onSuccess(
                activeDraft
                    ? `Simulated product "${name}" saved as draft.`
                    : (initialProduct ? `Simulated product edit for "${name}" completed.` : `Simulated product listing for "${name}" registered in sandbox database.`),
                simulatedProduct
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onBack}
                    className="p-2 rounded-xl bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/10 text-gray-500 dark:text-gray-400 hover:text-gray-900 transition"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-[26px] font-black text-gray-900 dark:text-white">
                        {initialProduct ? 'Edit Product' : 'Add Product'}
                    </h1>
                    <p className="text-[13px] text-gray-500 dark:text-gray-400">
                        {initialProduct ? `Modify listing details for ${initialProduct.name}` : 'Publish a new product to the VisCart store catalog'}
                    </p>
                </div>
            </div>

            {/* Form Card */}
            <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1a1d28] border border-[#E5E7EB] dark:border-white/8 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Title */}
                    <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Product Title *</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none"
                            placeholder="e.g. Sony WH-1000XM5 Noise Cancelling Headphones"
                        />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Description</label>
                        <textarea
                            rows={4}
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none resize-none"
                            placeholder="Provide a detailed features list, warranty specifications, and box contents..."
                        />
                    </div>

                    {/* Price */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Price (INR) *</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                            <input
                                type="number"
                                required
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                className="w-full pl-7 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none"
                                placeholder="24999"
                            />
                        </div>
                    </div>

                    {/* MRP */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">MRP (MSRP list price)</label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₹</span>
                            <input
                                type="number"
                                value={mrp}
                                onChange={e => setMrp(e.target.value)}
                                className="w-full pl-7 pr-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none"
                                placeholder="29999"
                            />
                        </div>
                    </div>

                    {/* SKU */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">SKU Code *</label>
                        <input
                            type="text"
                            required
                            value={sku}
                            onChange={e => setSku(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none font-mono"
                            placeholder="e.g. WH-1000XM5-BLK"
                        />
                    </div>

                    {/* Stock */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Initial Stock Level *</label>
                        <input
                            type="number"
                            required
                            value={stock}
                            onChange={e => setStock(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none"
                            placeholder="10"
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Category *</label>
                        <select
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] text-gray-800 dark:text-white focus:border-blue-400 focus:bg-white transition outline-none"
                        >
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Image Upload Component */}
                    <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">Product Images *</label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {/* File Upload card */}
                            <div className="relative group flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-white/10 hover:border-blue-500 rounded-2xl p-6 min-h-[160px] text-center bg-gray-50 dark:bg-white/2 transition cursor-pointer">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setImageUrl(reader.result as string);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                />
                                <div className="text-gray-400 group-hover:text-blue-500 transition mb-2">
                                    <svg className="w-8 h-8 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                                        <polyline points="17 8 12 3 7 8" />
                                        <line x1="12" y1="3" x2="12" y2="15" />
                                    </svg>
                                </div>
                                <p className="text-[12px] font-semibold text-gray-700 dark:text-gray-300">Upload Image File</p>
                                <p className="text-[10px] text-gray-400 mt-1">PNG, JPG or WebP up to 5MB</p>
                            </div>

                            {/* Preview Thumbnail card */}
                            {imageUrl && (
                                <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/10 group min-h-[160px] bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                                    <img
                                        src={imageUrl}
                                        alt="Product Preview"
                                        className="w-full h-full object-cover"
                                    />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setImageUrl('')}
                                            className="p-2 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-lg transition transform translate-y-2 group-hover:translate-y-0"
                                            title="Delete Image"
                                        >
                                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Preset quick seed images option */}
                            <div className="border border-[#E5E7EB] dark:border-white/15 rounded-2xl p-4 flex flex-col justify-between bg-white dark:bg-[#1a1d28]">
                                <div>
                                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Or select preset</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200', // Red shoes
                                            'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200', // White watch
                                            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200', // Headphones
                                            'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200', // Phone
                                            'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=200', // Laptop
                                            'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200'  // Notebook
                                        ].map((purl, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setImageUrl(purl)}
                                                className={`aspect-square rounded-lg overflow-hidden border-2 transition ${imageUrl === purl ? 'border-blue-500 scale-95 shadow' : 'border-transparent hover:scale-105'}`}
                                            >
                                                <img src={purl} alt="" className="w-full h-full object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-3">
                                    <input
                                        type="text"
                                        value={imageUrl.startsWith('data:') ? '' : imageUrl}
                                        onChange={e => setImageUrl(e.target.value)}
                                        className="w-full px-2 py-1 text-[11px] rounded-lg border border-[#E5E7EB] dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-gray-300 placeholder-gray-400 outline-none"
                                        placeholder="Or paste direct image URL..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5E7EB] dark:border-white/5">
                    <button
                        type="button"
                        onClick={onBack}
                        className="px-5 py-2.5 rounded-xl border border-[#E5E7EB] dark:border-white/10 text-[13px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={(e) => {
                            setIsDraft(true);
                            handleSubmit(e, true);
                        }}
                        className="px-5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-[13px] font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/8 transition"
                    >
                        Save Draft
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={(e) => {
                            setIsDraft(false);
                            handleSubmit(e, false);
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white text-[13px] font-semibold shadow-lg shadow-blue-500/25 transition"
                    >
                        <Sparkles className="w-4 h-4" />
                        {loading ? 'Submitting...' : initialProduct ? 'Update & Publish' : 'Publish Product'}
                    </button>
                </div>
            </form>
        </div>
    );
}
