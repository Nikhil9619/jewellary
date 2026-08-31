"use client";
import { useState } from "react";
import Link from "next/link";
import { Product } from "@/types/product";
import { useWishlistStore } from "@/lib/wishlistStore";

export function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} className={`w-3 h-3 ${s <= Math.round(rating) ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export function ProductCard({ p }: { p: Product & { bg?: string, accent?: string, badgeColor?: string } }) {
  const toggleWish = useWishlistStore(s => s.toggleItem);
  const isInWishlist = useWishlistStore(s => s.isInWishlist(String(p.id)));
  
  const disc = Math.round(((p.mrp - p.price) / p.mrp) * 100);

  return (
    <div className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100">
      <div className="relative">
        <Link href={`/product/${p.id}`} className="block">
          <div className={`relative ${p.bg ?? "bg-gray-50"} h-40 sm:h-48 flex items-center justify-center bg-gradient-to-b ${p.accent ?? "from-gray-100"} to-white overflow-hidden`}>
            {p.images && p.images.length > 0 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.images[0].image_url ?? p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 mix-blend-multiply" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-white/60 backdrop-blur flex items-center justify-center text-3xl shadow-md">
                💎
              </div>
            )}
          </div>
        </Link>
        
        {p.badge && (
          <span className={`absolute top-2 left-2 ${p.badgeColor?.includes('#D4537E') ? 'bg-[#8B1D2C]' : (p.badgeColor ?? "bg-[#8B1D2C]")} text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wide`}>
            {p.badge}
          </span>
        )}
      </div>

      <div className="p-2.5">
        <Link href={`/product/${p.id}`}>
          <p className="text-[12px] font-medium text-[#2C2C2A] line-clamp-2 mb-1 leading-tight group-hover:text-[#8B1D2C] transition-colors">{p.name}</p>
        </Link>
        <div className="flex items-center gap-1 mb-1">
          <Stars rating={p.rating} />
          <span className="text-[9px] text-[#888780]">({p.review_count || 0})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold text-[#2C2C2A]">₹{p.price}</span>
          <span className="text-[10px] text-[#888780] line-through">₹{p.mrp}</span>
          {disc > 0 && <span className="text-[9px] font-semibold text-[#8B1D2C]">{disc}% off</span>}
        </div>
      </div>
    </div>
  );
}
