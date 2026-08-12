'use client';

import React from 'react';
import { X, Star, ShoppingCart, TrendingUp } from 'lucide-react';

export default function CompareProducts({ products, onRemove, onClose, onNavigate }: {
  products: any[];
  onRemove: (id: string) => void;
  onClose: () => void;
  onNavigate: (page: string) => void;
}) {
  if (products.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-6xl max-h-[80vh] overflow-auto shadow-2xl">
        <div className="sticky top-0 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-violet-400" />
            <h2 className="text-sm font-black uppercase tracking-wider">Compare Products ({products.length})</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-lg transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0">
          {products.map((product) => (
            <div key={product.id} className="border-r border-zinc-800 last:border-r-0 p-6 space-y-4">
              <button
                onClick={() => onRemove(product.id)}
                className="text-pink-400 text-xs hover:text-pink-300 float-right"
              >
                Remove
              </button>

              <img
                src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'}
                alt={product.name}
                className="w-full h-48 object-contain rounded-xl"
              />

              <h3 className="text-sm font-bold text-white">{product.name}</h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Price</span>
                  <span className="text-white font-bold">₹{product.price?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Rating</span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                    {product.rating || 4.5}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Brand</span>
                  <span className="text-white">{product.brand?.name || 'N/A'}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Stock</span>
                  <span className={`${product.stock > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => { onClose(); onNavigate(`product/${product.slug}`); }}
                className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold rounded-xl hover:opacity-90 transition flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
