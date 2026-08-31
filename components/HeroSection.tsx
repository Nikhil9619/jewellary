'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface SlideProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  mrp: number;
  images: string[];
  avg_rating: number;
  review_count: number;
  badge: string;
  badgeColor: string;
}

interface HeroSectionProps {
  slides: SlideProduct[];
  campaignImage: string;
}

export default function HeroSection({ slides, campaignImage }: HeroSectionProps) {
  const [current, setCurrent] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const total = slides?.length || 0;

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % total);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, total]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { left, top, width, height } = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - left) / width - 0.5;
      const y = (e.clientY - top) / height - 0.5;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (!slides || total === 0) return null;

  const currentSlide = slides[current];

  return (
    <div 
      ref={containerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full min-h-[780px] lg:h-[500px] bg-[#FDFAF6] overflow-hidden font-[family-name:var(--font-roboto)]"
    >
      {/* BACKGROUND IMAGE */}
      <div className="absolute top-0 right-0 w-full lg:w-[60%] h-full z-0 pointer-events-none opacity-20 lg:opacity-100">
        <Image 
          src={campaignImage} 
          alt="Campaign" 
          fill 
          className="object-cover object-top"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FDFAF6] via-[#FDFAF6] lg:via-[#FDFAF6]/40 to-transparent"></div>
      </div>

      {/* PARALLAX ORNAMENTS */}
      <div 
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ 
          transform: `translate(${mousePos.x * 10}px, ${mousePos.y * 10}px)`,
          transition: 'transform 0.4s ease-out'
        }}
      >
        <div className="absolute top-[8%] left-[20%] text-[#C9A96E] opacity-20 animate-pulse text-xl">✦</div>
        <div className="absolute bottom-[25%] left-[35%] text-[#C9A96E] opacity-15 text-lg">✦</div>
      </div>

      {/* MAIN LAYOUT (Tightened spacing to reduce top gap) */}
      <div className="relative h-full max-w-7xl mx-auto px-6 lg:px-12 z-20 flex flex-col lg:flex-row items-center pt-4 lg:pt-0">
        
        {/* A. PRODUCT DISPLAY (Reduced margins) */}
        <div 
          className="w-full lg:w-1/2 flex items-center justify-center relative mb-4 lg:mb-0 lg:order-2"
          style={{ 
            transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)`,
            transition: 'transform 0.6s ease-out'
          }}
        >
          <div className="relative w-[240px] h-[240px] lg:w-[440px] lg:h-[440px] group">
            <div className="absolute inset-0 rounded-[40px] border-[2px] border-[#C9A96E]/30 rotate-6 group-hover:rotate-12 transition-transform duration-1000"></div>
            <div className="absolute inset-2 rounded-[40px] border border-[#7B1C2E]/10 -rotate-6 group-hover:-rotate-12 transition-transform duration-1000"></div>
            
            <div className="absolute inset-6 bg-white/95 backdrop-blur-2xl rounded-[35px] shadow-xl overflow-hidden border border-white/60 p-4 lg:p-12">
               <div className="relative w-full h-full animate-[float_5s_ease-in-out_infinite]">
                 {currentSlide.images && currentSlide.images[0] && (
                   <Image 
                    src={currentSlide.images[0]} 
                    alt={currentSlide.name} 
                    fill 
                    className="object-contain drop-shadow-lg scale-110 group-hover:scale-125 transition-transform duration-700"
                   />
                 )}
               </div>
            </div>

            {/* Price Tag Bubble */}
            <div className="absolute -left-2 lg:-left-8 bottom-[10%] p-2 lg:p-4 bg-[#1A1A1A] text-white rounded-2xl shadow-xl z-30 animate-[float_6s_ease-in-out_infinite_alternate]">
               <div className="text-[14px] lg:text-[20px] font-bold tracking-tight">₹{(currentSlide.price / 100).toLocaleString('en-IN')}</div>
            </div>
          </div>
        </div>

        {/* B. TEXT CONTENT (Reduced top margin) */}
        <div className="w-full lg:w-1/2 lg:order-1 flex flex-col items-center lg:items-start text-center lg:text-left">
          <div className="flex items-center gap-3 mb-3 lg:mb-6">
            <div className="inline-block px-3 py-1 rounded-full bg-[#7B1C2E]/10 border border-[#7B1C2E]/20 text-[#7B1C2E] text-[9px] font-bold tracking-[0.15em] uppercase">
              {currentSlide.badge || "LIMITED"}
            </div>
            <div className="flex items-center gap-1.5">
               <span className="relative flex h-1.5 w-1.5">
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                 <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
               </span>
               <span className="text-[8px] text-red-500 font-bold uppercase tracking-wider">Fast Selling</span>
            </div>
          </div>

          <h1 className="text-[36px] lg:text-[76px] font-black leading-[1.0] text-[#1A1A1A] mb-4 lg:mb-8 tracking-tighter">
            <span className="block italic font-serif font-light text-[#C9A96E]">Signature</span>
            Elegance.
          </h1>

          <p className="text-[13px] lg:text-[16px] text-[#555] mb-6 lg:mb-10 max-w-[420px] leading-relaxed">
            Discover <strong>{currentSlide.name}</strong>. Premium imitation jewelry crafted for timeless beauty.
          </p>

          <div className="flex flex-row items-center justify-center lg:justify-start gap-3 lg:gap-6 w-full lg:w-auto">
            <Link 
              href={`/product/${currentSlide.id}`} 
              className="px-6 lg:px-10 py-3 lg:py-4 bg-[#7B1C2E] text-white rounded-full text-[10px] lg:text-[11px] font-bold tracking-[0.1em] uppercase hover:bg-[#C9A96E] transition-all duration-500 shadow-lg shadow-[#7B1C2E]/20"
            >
              Shop Now
            </Link>
            <Link 
              href="/products" 
              className="px-6 lg:px-10 py-3 lg:py-4 border border-[#1A1A1A] text-[#1A1A1A] rounded-full text-[10px] lg:text-[11px] font-bold tracking-[0.1em] uppercase hover:bg-[#1A1A1A] hover:text-white transition-all duration-300"
            >
              Explore All
            </Link>
          </div>

          {/* Social Proof (More compact) */}
          <div className="mt-6 lg:mt-10 flex items-center justify-center lg:justify-start gap-4 lg:gap-8 border-t border-gray-200 pt-5 lg:pt-8 w-full">
             <div className="flex flex-col">
                <span className="text-[14px] lg:text-[20px] font-bold text-[#1A1A1A]">5K+</span>
                <span className="text-[8px] text-gray-400 uppercase tracking-widest">Fans</span>
             </div>
             <div className="w-[1px] h-6 bg-gray-200"></div>
             <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-6 h-6 lg:w-8 lg:h-8 rounded-full border-2 border-white bg-gray-100 overflow-hidden relative shadow-sm">
                      <Image src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" fill />
                    </div>
                  ))}
                </div>
                <span className="text-[9px] text-gray-400 font-medium italic">Trusted Quality</span>
             </div>
          </div>
        </div>
      </div>

      {/* C. BOTTOM PRODUCT STRIP (Positioned tightly at the bottom) */}
      <div className="absolute bottom-4 left-0 w-full z-40">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-3 lg:gap-6 overflow-x-auto no-scrollbar py-2 lg:py-4">
            {slides.map((slide, idx) => (
              <div 
                key={slide.id}
                onClick={() => setCurrent(idx)}
                className={`relative min-w-[190px] lg:min-w-[240px] h-[75px] lg:h-[90px] rounded-2xl cursor-pointer transition-all duration-500 overflow-hidden border shadow-sm
                  ${current === idx 
                    ? `w-[270px] lg:w-[340px] shadow-xl bg-white border-[#C9A96E]` 
                    : `bg-white/90 backdrop-blur-md border-transparent opacity-60 hover:opacity-100`
                  }
                `}
              >
                <div className="flex h-full items-center">
                  <div className="w-[70px] lg:w-[90px] h-full relative p-2 bg-gray-50/20">
                    {slide.images && slide.images[0] && (
                      <Image src={slide.images[0]} alt={slide.name} fill className="object-contain p-1 mix-blend-multiply" />
                    )}
                  </div>
                  <div className="flex-1 px-3 pr-4">
                    <div className="text-[8px] text-[#C9A96E] font-bold uppercase tracking-widest leading-none mb-1">{slide.category}</div>
                    <div className="text-[12px] lg:text-[14px] font-bold text-[#1A1A1A] leading-tight truncate">{slide.name}</div>
                    <div className="text-[9px] text-[#7B1C2E] font-bold mt-0.5">₹{(slide.price / 100).toLocaleString('en-IN')}</div>
                  </div>
                </div>
                {current === idx && (
                  <div className="absolute bottom-0 left-0 h-1 bg-[#7B1C2E] animate-[progressBar_5s_linear]" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-8px) rotate(1deg); }
        }
        @keyframes progressBar {
          from { width: 0; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
