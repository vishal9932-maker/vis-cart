'use client';

import React, { memo } from 'react';
import { Heart, ShoppingCart, Star, Eye, GitCompare } from 'lucide-react';

const ProductCard = memo(function ProductCard({
  product,
  onNavigate,
  onAddToCart,
  onToggleWishlist,
  onAddCompare,
  isWishlisted,
}: {
  product: any;
  onNavigate: (page: string) => void;
  onAddToCart?: (product: any) => void;
  onToggleWishlist?: (product: any) => void;
  onAddCompare?: (product: any) => void;
  isWishlisted?: boolean;
}) {
  const imageUrl = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400';
  const rating = product.rating || (Math.random() * 2 + 3).toFixed(1);
  const reviewsCount = product.reviewsCount || Math.floor(Math.random() * 500);
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : null;

  return (
    <div className="group relative bg-zinc-900/40 border border-zinc-800/50 rounded-2xl overflow-hidden hover:border-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/5 hover:scale-[1.02] will-change-transform">
      <div className="relative aspect-square overflow-hidden bg-zinc-950">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
          decoding="async"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {discount && (
          <div className="absolute top-2 left-2 bg-gradient-to-r from-pink-600 to-red-600 text-white text-[10px] font-black px-2 py-1 rounded-lg">
            -{discount}%
          </div>
        )}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {onToggleWishlist && (
            <button
              onClick={() => onToggleWishlist(product)}
              className={`p-2 rounded-full backdrop-blur-md transition ${isWishlisted ? 'bg-pink-500/20 text-pink-400' : 'bg-black/40 text-white hover:bg-pink-500/20 hover:text-pink-400'}`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-pink-400' : ''}`} />
            </button>
          )}
          {onAddCompare && (
            <button
              onClick={() => onAddCompare(product)}
              className="p-2 rounded-full bg-black/40 text-white hover:bg-violet-500/20 hover:text-violet-400 transition"
            >
              <GitCompare className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">
            {product.brand?.name || product.category?.name || 'Premium'}
          </span>
          <div className="flex items-center gap-1 ml-auto">
            <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
            <span className="text-xs font-bold text-zinc-300">{rating}</span>
            <span className="text-[10px] text-zinc-600">({reviewsCount})</span>
          </div>
        </div>

        <button
          onClick={() => onNavigate(`product/${product.slug}`)}
          className="text-left"
        >
          <h3 className="text-sm font-bold text-white leading-tight line-clamp-2 group-hover:text-violet-400 transition">
            {product.name}
          </h3>
        </button>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-black text-white">₹{product.price?.toLocaleString()}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-zinc-500 line-through">₹{product.compareAtPrice?.toLocaleString()}</span>
          )}
        </div>

        <button
          onClick={() => onAddToCart?.(product)}
          className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold rounded-xl hover:opacity-90 transition flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300"
        >
          <ShoppingCart className="w-4 h-4" />
          Add to Cart
        </button>
      </div>
    </div>
  );
});

export default ProductCard;
