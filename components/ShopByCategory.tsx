'use client';

import Link from 'next/link';
import React from 'react';

// --- DATA ---
const CATEGORIES = [
  {
    name: "Earrings",
    count: 240,
    bg: "#FDF5F0",
    border: "#D4A574",
    iconBg: "#F5E6D3",
    iconBorder: "#C9906A",
    nameColor: "#7B3A1E",
    countColor: "#C9906A",
    route: "/category/earrings",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 11c0-2 1-3 2-3s2 1 2 3v2a2 2 0 0 1-4 0v-2z" />
        <circle cx="9" cy="17" r="1.5" />
        <path d="M9 15v1" />
        <path d="M15 11c0-2 1-3 2-3s2 1 2 3v2a2 2 0 0 1-4 0v-2z" />
        <circle cx="17" cy="17" r="1.5" />
        <path d="M17 15v1" />
        <path d="M9 5v3" />
        <path d="M17 5v3" />
      </svg>
    )
  },
  {
    name: "Necklaces",
    count: 185,
    bg: "#FDF8F0",
    border: "#C9A96E",
    iconBg: "#F5EDDA",
    iconBorder: "#B8924E",
    nameColor: "#7B1C2E",
    countColor: "#C9A96E",
    route: "/category/necklaces",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4c0 7 4 12 8 12s8-5 8-12" />
        <circle cx="12" cy="19" r="3" />
        <path d="M12 16v1" />
      </svg>
    )
  },
  {
    name: "Rings",
    count: 320,
    bg: "#FDF0F3",
    border: "#C98FA0",
    iconBg: "#F5D8E0",
    iconBorder: "#B87080",
    nameColor: "#7B1C2E",
    countColor: "#C98FA0",
    route: "/category/rings",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="15" r="6" />
        <path d="M9.5 7.5L12 4l2.5 3.5L12 9z" />
        <path d="M12 9v1" />
      </svg>
    )
  },
  {
    name: "Bangles",
    count: 150,
    bg: "#FBF0F5",
    border: "#B87090",
    iconBg: "#F0D0DC",
    iconBorder: "#9B5070",
    nameColor: "#7B1C2E",
    countColor: "#B87090",
    route: "/category/bangles",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="4" r="1.5" />
        <circle cx="12" cy="20" r="1.5" />
        <circle cx="4" cy="12" r="1.5" />
        <circle cx="20" cy="12" r="1.5" />
      </svg>
    )
  },
  {
    name: "Bracelets",
    count: 198,
    bg: "#FDF5F8",
    border: "#D4A0B4",
    iconBg: "#F5E0EA",
    iconBorder: "#C08090",
    nameColor: "#7B1C2E",
    countColor: "#D4A0B4",
    route: "/category/bracelets",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12a8 8 0 0 0 16 0" />
        <circle cx="7" cy="16" r="2" />
        <circle cx="12" cy="18" r="2" />
        <circle cx="17" cy="16" r="2" />
        <path d="M7 12v3" />
        <path d="M12 12v5" />
        <path d="M17 12v3" />
      </svg>
    )
  },
  {
    name: "Anklets",
    count: 112,
    bg: "#FEF8F0",
    border: "#D4B87E",
    iconBg: "#F5ECD8",
    iconBorder: "#C0A060",
    nameColor: "#7B1C2E",
    countColor: "#C0A060",
    route: "/category/anklets",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10c4 4 14 4 18 0" />
        <circle cx="7" cy="16" r="1.5" fill="currentColor" />
        <circle cx="12" cy="17" r="1.5" fill="currentColor" />
        <circle cx="17" cy="16" r="1.5" fill="currentColor" />
        <path d="M7 13.5v1.5" />
        <path d="M12 14.5v1.5" />
        <path d="M17 13.5v1.5" />
      </svg>
    )
  }
];

export default function ShopByCategory() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      
      {/* HEADER */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <h3 
            className="font-[family-name:var(--font-cormorant)] uppercase tracking-[0.14em] text-[10px] text-[#C9A96E] mb-[5px]"
          >
            Browse by style
          </h3>
          <h2 
            className="font-[family-name:var(--font-cormorant)] text-[28px] font-medium text-[#7B1C2E] leading-none"
          >
            Shop by Category
          </h2>
        </div>
        <Link 
          href="/products"
          className="font-[family-name:var(--font-cormorant)] text-[12px] uppercase tracking-[0.08em] text-[#7B1C2E] border-b border-[#C9A96E] pb-[2px] transition-opacity hover:opacity-80"
        >
          View all →
        </Link>
      </div>

      {/* CATEGORY GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[14px]">
        {CATEGORIES.map((cat, idx) => (
          <Link
            key={idx}
            href={cat.route}
            className="relative overflow-hidden group flex flex-col items-center rounded-[14px] pt-6 px-4 pb-5 cursor-pointer transition-all duration-180 ease-out hover:-translate-y-[3px] active:scale-[0.98] active:duration-100"
            style={{
              backgroundColor: cat.bg,
              border: `1px solid ${cat.border}`,
            }}
          >
            {/* Hover shadow effect pseudo-element to not break box model */}
            <div className="absolute inset-0 rounded-[14px] opacity-0 group-hover:opacity-100 transition-opacity duration-180 shadow-[0_8px_24px_rgba(123,28,46,0.10)] pointer-events-none" />

            {/* Decorative ✦ */}
            <span 
              className="absolute top-[10px] right-[12px] text-[11px] opacity-40 font-[family-name:var(--font-cormorant)] select-none pointer-events-none"
              style={{ color: cat.border }}
            >
              ✦
            </span>

            {/* Icon Circle */}
            <div 
              className="w-[56px] h-[56px] rounded-full flex items-center justify-center mb-1 group-hover:scale-105 transition-transform duration-300 ease-out"
              style={{
                backgroundColor: cat.iconBg,
                border: `1px solid ${cat.iconBorder}`,
                color: cat.nameColor // so stroke="currentColor" uses the category color
              }}
            >
              {cat.icon}
            </div>

            {/* Text Block */}
            <div className="text-center flex flex-col items-center gap-0 mt-3 relative z-10">
              <h4 
                className="font-[family-name:var(--font-cormorant)] text-[14px] font-medium tracking-[0.04em]"
                style={{ color: cat.nameColor }}
              >
                {cat.name}
              </h4>
              <p 
                className="font-[family-name:var(--font-cormorant)] text-[11px] tracking-[0.06em] mt-[2px]"
                style={{ color: cat.countColor }}
              >
                {cat.count} styles
              </p>
              
              <span 
                className="font-[family-name:var(--font-cormorant)] text-[10px] uppercase tracking-[0.08em] opacity-70 mt-2 transition-transform duration-300 group-hover:translate-y-0 translate-y-1"
                style={{ color: cat.nameColor }}
              >
                Explore →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* ORNAMENTAL DIVIDER */}
      <div className="mt-16 flex items-center justify-center gap-4 px-8 opacity-60">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#C9A96E]" />
        <span className="text-[#C9A96E] text-sm">✦</span>
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#C9A96E]" />
      </div>

    </section>
  );
}
