import { create } from 'zustand';
import { API_BASE } from '../lib/api';

interface CartItem {
    id: string; // Unique combination key (productId + variantId)
    productId: string;
    variantId: string | null;
    name: string;
    price: number;
    quantity: number;
    image: string;
    sku: string;
    variantName?: string;
    storeId?: string;
}

interface CartState {
    items: CartItem[];
    couponCode: string | null;
    discountAmount: number;
    miniCartOpen: boolean;

    // Computed values
    getSubtotal: () => number;
    getTax: () => number;
    getShipping: () => number;
    getTotal: () => number;

    // Actions
    fetchCart: () => Promise<void>;
    hydrateFromStorage: () => void;
    addItem: (item: Omit<CartItem, 'quantity' | 'id'>, quantity?: number) => Promise<void>;
    removeItem: (id: string) => Promise<void>;
    updateQuantity: (id: string, quantity: number) => Promise<void>;
    applyCoupon: (code: string) => Promise<boolean>;
    clearCart: () => Promise<void>;
    setMiniCartOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>((set, get) => ({
    // Always start with [] so SSR and client initial render match (prevents hydration mismatch)
    items: [],
    couponCode: null,
    discountAmount: 0,
    miniCartOpen: false,

    getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    },

    getTax: () => {
        return parseFloat((get().getSubtotal() * 0.18).toFixed(2)); // 18% standard GST
    },

    getShipping: () => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return 0;
        return subtotal > 1500 ? 0 : 150; // Free shipping over INR 1500
    },

    getTotal: () => {
        const subtotal = get().getSubtotal();
        const tax = get().getTax();
        const shipping = get().getShipping();
        const discount = get().discountAmount;
        return Math.max(0, subtotal + tax + shipping - discount);
    },

    setMiniCartOpen: (open) => set({ miniCartOpen: open }),

    // Call this once on the client after mount to load persisted cart without SSR mismatch
    hydrateFromStorage: () => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem('viscart_cart');
            if (stored) {
                try {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed)) {
                        set({ items: parsed });
                    }
                } catch { }
            }
        }
    },

    fetchCart: async () => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
        if (!token) return;

        try {
            const res = await fetch(`${API_BASE}/api/v1/carts`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.status === 'success' && data.cart && data.cart.items) {
                const mapped: CartItem[] = data.cart.items.map((it: any) => ({
                    id: it.productVariantId ? `${it.productId}-${it.productVariantId}` : it.productId,
                    productId: it.productId,
                    variantId: it.productVariantId,
                    name: it.product?.name || 'VisCart Item',
                    price: parseFloat(it.variant?.price || it.product?.price || '0'),
                    quantity: it.quantity,
                    image: it.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&fit=crop',
                    sku: it.variant?.sku || it.product?.sku || ''
                }));
                set({ items: mapped });
                localStorage.setItem('viscart_cart', JSON.stringify(mapped));
            }
        } catch (err) {
            console.warn('Could not fetch cart from MySQL. Using local storage.');
        }
    },

    addItem: async (item, quantity = 1) => {
        const items = [...get().items];
        const id = item.variantId ? `${item.productId}-${item.variantId}` : item.productId;
        const existingIndex = items.findIndex((i) => i.id === id);

        if (existingIndex > -1) {
            items[existingIndex].quantity += quantity;
        } else {
            items.push({ ...item, id, quantity });
        }

        // 1. Sync to local storage
        localStorage.setItem('viscart_cart', JSON.stringify(items));
        set({ items, miniCartOpen: true });

        // 2. Sync to MySQL API backend if user logged in
        const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
        if (token) {
            try {
                await fetch(`${API_BASE}/api/v1/carts/items`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        productId: item.productId,
                        variantId: item.variantId,
                        quantity
                    })
                });
            } catch (err) {
                console.warn('Unable to push cart item addition to MySQL database:', err);
            }
        }
    },

    removeItem: async (id) => {
        const itemToRemove = get().items.find((i) => i.id === id);
        const items = get().items.filter((i) => i.id !== id);
        localStorage.setItem('viscart_cart', JSON.stringify(items));
        set({ items });

        const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
        if (token && itemToRemove) {
            try {
                // Delete from DB: we can use product variant ID or item combination key lookup
                await fetch(`${API_BASE}/api/v1/carts/items/${itemToRemove.productId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
            } catch (err) {
                console.warn('Could not sync item delete with MySQL db:', err);
            }
        }
    },

    updateQuantity: async (id, quantity) => {
        if (quantity <= 0) {
            await get().removeItem(id);
            return;
        }
        const items = get().items.map((i) => (i.id === id ? { ...i, quantity } : i));
        const target = items.find(i => i.id === id);
        localStorage.setItem('viscart_cart', JSON.stringify(items));
        set({ items });

        const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
        if (token && target) {
            try {
                await fetch(`${API_BASE}/api/v1/carts/items`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        productId: target.productId,
                        variantId: target.variantId,
                        quantity: quantity - target.quantity
                    })
                });
            } catch (err) {
                console.warn('Could not update quantity on remote db:', err);
            }
        }
    },

    applyCoupon: async (code) => {
        const subtotal = get().getSubtotal();
        if (subtotal === 0) return false;

        const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
        if (token) {
            try {
                const res = await fetch(`${API_BASE}/api/v1/orders/coupon/validate`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ code })
                });
                const data = await res.json();
                if (data.status === 'success' && data.valid) {
                    const discount = data.type === 'percent'
                        ? parseFloat((subtotal * (data.discount / 100)).toFixed(2))
                        : data.discount;
                    set({ couponCode: code, discountAmount: discount });
                    return true;
                }
            } catch (err) {
                console.warn('Coupon endpoint offline. Verifying locally.');
            }
        }

        // Local verification fallback
        const promo = code.toUpperCase();
        if (promo === 'VISCART10' || promo === 'WELCOME10') {
            const discount = parseFloat((subtotal * 0.1).toFixed(2)); // 10% off
            set({ couponCode: promo, discountAmount: discount });
            return true;
        } else if (promo === 'SAVE500') {
            const discount = subtotal > 3000 ? 500 : 0;
            if (discount > 0) {
                set({ couponCode: promo, discountAmount: 500 });
                return true;
            }
        }
        return false;
    },

    clearCart: async () => {
        localStorage.removeItem('viscart_cart');
        set({ items: [], couponCode: null, discountAmount: 0 });

        const token = typeof window !== 'undefined' ? localStorage.getItem('viscart_token') : null;
        if (token) {
            try {
                await fetch(`${API_BASE}/api/v1/carts`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
            } catch (err) {
                console.warn('Could not sync clear cart with MySQL db:', err);
            }
        }
    },
}));
