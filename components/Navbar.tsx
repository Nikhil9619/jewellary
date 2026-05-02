'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useCartStore } from '@/lib/cartStore'
import { useWishlistStore } from '@/lib/wishlistStore'

const MAROON = '#7B1C2E'
const GOLD = '#C9A96E'
const IVORY = '#FDFAF6'
const CREAM = '#F5E6C8'
const DARK_BROWN = '#5C3A1E'
const TEXT_LIGHT = '#F5E6C8'

const MARQUEE_TEXT = "✦ Free shipping above ₹499   ✦ Cash on delivery available   ✦ 14-day easy returns   ✦ 100% imitation jewellery   ✦ Trusted by 18,000+ customers   ";

const NAV_LINKS = [
  { label: 'All', href: '/products' },
  { label: 'Earrings', href: '/category/earrings' },
  { label: 'Necklaces', href: '/category/necklaces' },
  { label: 'Rings', href: '/category/rings' },
  { label: 'Bangles', href: '/category/bangles' },
  { label: 'Bracelets', href: '/category/bracelets' },
  { label: 'Anklets', href: '/category/anklets' },
  { label: 'Sale', href: '/sale', highlight: true },
]

export default function Navbar() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  
  const cartItems = useCartStore(s => s.items)
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0)
  const wishlistCount = useWishlistStore(s => s.items.length)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (href: string) => {
    if (href === '/products') return pathname === href
    return pathname.startsWith(href)
  }

  return (
    <header 
      className={`sticky top-0 z-50 w-full transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_2px_12px_rgba(123,28,46,0.08)]' : ''
      }`}
      style={{ backgroundColor: IVORY }}
    >
      {/* ── LAYER 1: MARQUEE ANNOUNCEMENT BAR ── */}
      <div 
        style={{ backgroundColor: MAROON, height: '28px' }}
        className="w-full overflow-hidden flex items-center relative z-[60]"
      >
        <div className="flex whitespace-nowrap animate-marquee hover:[animation-play-state:paused]">
          <span 
            style={{ color: TEXT_LIGHT, letterSpacing: '0.12em' }}
            className="text-[10px] md:text-[10px] font-[family-name:var(--font-cormorant)] uppercase"
          >
            {MARQUEE_TEXT} {MARQUEE_TEXT}
          </span>
          <span 
            style={{ color: TEXT_LIGHT, letterSpacing: '0.12em' }}
            className="text-[10px] md:text-[10px] font-[family-name:var(--font-cormorant)] uppercase ml-4"
          >
            {MARQUEE_TEXT} {MARQUEE_TEXT}
          </span>
        </div>
      </div>

      {/* ── LAYER 2: MAIN LOGO + ICONS ROW ── */}
      <div className="h-[72px] px-6 flex items-center justify-between">
        {/* LEFT: LOGO */}
        <div className="flex items-center gap-[10px]">
          <Link href="/" className="flex items-center gap-[10px]">
            <div className="w-[40px] md:w-[52px] h-[40px] md:h-[52px] relative rounded-full border-[1.5px] border-[#C9A96E] overflow-hidden">
              <Image 
                src="/logo.png" 
                alt="Kanchan Jewels Logo" 
                fill 
                className="object-cover"
                sizes="(max-width: 768px) 40px, 52px"
              />
            </div>
            <div className="flex flex-col gap-0">
              <span 
                style={{ color: MAROON, letterSpacing: '0.04em' }}
                className="text-base md:text-[18px] font-semibold font-[family-name:var(--font-cormorant)] leading-tight"
              >
                Kanchan Jewels
              </span>
              <span 
                style={{ color: GOLD, letterSpacing: '0.18em' }}
                className="hidden md:block text-[9px] uppercase font-[family-name:var(--font-cormorant)] mt-0.5"
              >
                Imitation Jewellery
              </span>
            </div>
          </Link>
        </div>

        {/* CENTER: SPACER */}
        <div className="flex-1" />

        {/* RIGHT: ACTION ICONS */}
        <div className="flex items-center gap-[10px]">
          {/* Search Icon */}
          <button className="flex flex-col items-center gap-1">
            <div 
              style={{ backgroundColor: IVORY, borderColor: GOLD }}
              className="w-[34px] h-[34px] rounded-full border flex items-center justify-center"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MAROON} strokeWidth="1.2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </div>
            <span style={{ color: GOLD, letterSpacing: '0.06em' }} className="text-[8px] uppercase font-[family-name:var(--font-cormorant)]">Search</span>
          </button>

          {/* Wishlist Icon */}
          <Link href="/wishlist" className="hidden md:flex flex-col items-center gap-1">
            <div 
              style={{ backgroundColor: IVORY, borderColor: GOLD }}
              className="w-[34px] h-[34px] rounded-full border flex items-center justify-center relative"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MAROON} strokeWidth="1.2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
              {wishlistCount > 0 && (
                <span 
                  style={{ backgroundColor: MAROON, color: CREAM }}
                  className="absolute top-[-4px] right-[-4px] w-[14px] h-[14px] rounded-full flex items-center justify-center text-[8px] font-bold"
                >
                  {wishlistCount}
                </span>
              )}
            </div>
            <span style={{ color: GOLD, letterSpacing: '0.06em' }} className="text-[8px] uppercase font-[family-name:var(--font-cormorant)]">Wishlist</span>
          </Link>

          {/* Cart Icon */}
          <Link href="/cart" className="flex flex-col items-center gap-1">
            <div 
              style={{ backgroundColor: IVORY, borderColor: GOLD }}
              className="w-[34px] h-[34px] rounded-full border flex items-center justify-center relative"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MAROON} strokeWidth="1.2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4H6z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              {cartCount > 0 && (
                <span 
                  style={{ backgroundColor: MAROON, color: CREAM }}
                  className="absolute top-[-4px] right-[-4px] w-[14px] h-[14px] rounded-full flex items-center justify-center text-[8px] font-bold"
                >
                  {cartCount}
                </span>
              )}
            </div>
            <span style={{ color: GOLD, letterSpacing: '0.06em' }} className="text-[8px] uppercase font-[family-name:var(--font-cormorant)]">Cart</span>
          </Link>

          {/* Hamburger (Mobile) */}
          <button 
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex md:hidden flex-col items-center gap-1"
          >
            <div 
              style={{ backgroundColor: IVORY, borderColor: GOLD }}
              className="w-[34px] h-[34px] rounded-full border flex items-center justify-center"
            >
              <div className="w-[20px] flex flex-col gap-1">
                <div className="h-[1.5px] w-full" style={{ backgroundColor: MAROON }} />
                <div className="h-[1.5px] w-full" style={{ backgroundColor: MAROON }} />
                <div className="h-[1.5px] w-full" style={{ backgroundColor: MAROON }} />
              </div>
            </div>
            <span style={{ color: GOLD, letterSpacing: '0.06em' }} className="text-[8px] uppercase font-[family-name:var(--font-cormorant)]">Menu</span>
          </button>
        </div>
      </div>

      {/* ── LAYER 3: CATEGORY NAVIGATION ROW (Desktop) ── */}
      <div 
        style={{ 
          backgroundColor: IVORY,
          borderTop: '0.5px solid #E8D9C0',
          borderBottom: '1px solid #C9A96E'
        }}
        className="hidden md:flex h-[40px] items-center justify-center px-4"
      >
        <div className="flex items-center">
          {NAV_LINKS.map((link, idx) => (
            <div key={link.href} className="flex items-center">
              <Link 
                href={link.href}
                className={`group relative h-[40px] px-[14px] flex items-center text-[12px] uppercase font-[family-name:var(--font-cormorant)] tracking-[0.10em] transition-colors duration-200 ${
                  isActive(link.href) ? 'text-[#7B1C2E] font-semibold' : 'text-[#5C3A1E] hover:text-[#7B1C2E]'
                } ${link.highlight ? 'text-[#7B1C2E] font-semibold' : ''}`}
              >
                {link.label}
                {link.highlight && <span className="ml-1 text-[#C9A96E]">✦</span>}
                
                {/* Underline for active and hover */}
                <span 
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[1.5px] bg-[#7B1C2E] transition-all duration-300 ${
                    isActive(link.href) ? 'w-[60%]' : 'w-0 group-hover:w-[60%]'
                  }`}
                />
              </Link>
              
              {idx < NAV_LINKS.length - 1 && (
                <span className="text-[#C9A96E] text-[10px]">✦</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── MOBILE MENU (Slide-down) ── */}
      <div 
        className={`md:hidden overflow-hidden transition-all duration-500 ease-in-out border-[#C9A96E] ${
          mobileOpen ? 'max-h-screen border-b' : 'max-h-0'
        }`}
        style={{ backgroundColor: IVORY }}
      >
        <div className="flex flex-col py-2">
          {NAV_LINKS.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`w-full px-6 py-3 border-b border-[#E8D9C0]/50 text-sm font-[family-name:var(--font-cormorant)] transition-colors ${
                isActive(link.href) ? 'text-[#7B1C2E] font-semibold' : 'text-[#5C3A1E]'
              }`}
            >
              {link.label}
              {link.highlight && <span className="ml-1 text-[#C9A96E]">✦</span>}
            </Link>
          ))}
          <Link
            href="/wishlist"
            onClick={() => setMobileOpen(false)}
            className="w-full px-6 py-4 text-sm font-[family-name:var(--font-cormorant)] text-[#5C3A1E] flex items-center justify-between"
          >
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span className="bg-[#7B1C2E] text-white text-[10px] px-2 py-0.5 rounded-full">{wishlistCount}</span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
