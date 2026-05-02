"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";
import { ProductCard } from "@/components/ProductCard";
import Loader from "@/components/ui/Loader";
import Navbar from "@/components/Navbar";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Product {
  id: number;
  name: string;
  price: number;
  mrp: number;
  rating: number;
  reviews: number;
  badge: string;
  badgeColor: string;
  bg: string;
  accent: string;
  images?: { id: number; image_url: string; alt?: string }[];
}

// ─── Static Data ──────────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Earrings", "Necklaces", "Rings", "Bangles", "Bracelets", "Anklets"];

const CATEGORY_CARDS = [
  { name: "Earrings", count: 240, emoji: "💎", bg: "bg-rose-50", ring: "ring-rose-200" },
  { name: "Necklaces", count: 185, emoji: "📿", bg: "bg-amber-50", ring: "ring-amber-200" },
  { name: "Rings", count: 320, emoji: "💍", bg: "bg-purple-50", ring: "ring-purple-200" },
  { name: "Bangles", count: 150, emoji: "🔮", bg: "bg-blue-50", ring: "ring-blue-200" },
  { name: "Bracelets", count: 198, emoji: "✨", bg: "bg-green-50", ring: "ring-green-200" },
  { name: "Anklets", count: 112, emoji: "🌸", bg: "bg-pink-50", ring: "ring-pink-200" },
];

const BGS = [
  { bg: "bg-amber-50", accent: "from-amber-100" },
  { bg: "bg-rose-50", accent: "from-rose-100" },
  { bg: "bg-purple-50", accent: "from-purple-100" },
  { bg: "bg-blue-50", accent: "from-blue-100" },
  { bg: "bg-green-50", accent: "from-green-100" },
  { bg: "bg-yellow-50", accent: "from-yellow-100" },
  { bg: "bg-pink-50", accent: "from-pink-100" },
  { bg: "bg-teal-50", accent: "from-teal-100" }
];

const TRUST = [
  { icon: "🚚", title: "Free Shipping", sub: "On orders above ₹499" },
  { icon: "↩️", title: "14-Day Returns", sub: "Easy & hassle-free" },
  { icon: "💸", title: "COD Available", sub: "Pay at your doorstep" },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const items = useCartStore(s => s.items);
  const cartCount = items.reduce((s, i) => s + i.qty, 0);
  const wishCount = useWishlistStore(s => s.items.length);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products?featured=1")
      .then(r => r.json())
      .then(({ success, data }) => {
        if (success) {
          setProducts(data.slice(0, 8).map((p: any, i: number) => {
            const disc = Math.round(((p.mrp - p.price) / p.mrp) * 100);
            return {
              id: p.id,
              name: p.name,
              price: p.price / 100,
              mrp: p.mrp / 100,
              rating: 4.5 + (Math.random() * 0.5),
              reviews: Math.floor(Math.random() * 300) + 50,
              badge: disc > 0 ? `${disc}% OFF` : "New",
              badgeColor: disc > 0 ? "bg-[#8B1D2C]" : "bg-[#2C2C2A]",
              images: p.images,
              ...BGS[i % BGS.length]
            };
          }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <Navbar />

      <main>
        {/* Category Pills */}
        {/* <div className="sticky top-14 z-40 bg-white/80 backdrop-blur-md border-b border-gray-50 px-4 py-2 overflow-x-auto no-scrollbar">
          <div className="flex gap-2 w-max mx-auto">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                id={`cat-pill-${cat.toLowerCase()}`}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all duration-200 ${activeCategory === cat
                  ? "bg-[#8B1D2C] text-white shadow-md"
                  : "bg-white text-[#2C2C2A] border border-gray-100 hover:border-gray-300"
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div> */}

        {/* ── HERO ── */}
        <section className="relative overflow-hidden bg-[#F9F7F4] px-4 pt-10 pb-12 md:pt-16 md:pb-20">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 text-center md:text-left animate-fade-up">
              <span className="inline-block text-[#8B1D2C] text-sm font-semibold tracking-widest uppercase mb-3">
                ✦ New arrivals this week
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#2C2C2A] leading-tight mb-4">
                Sparkling styles,<br />
                <span className="italic text-[#8B1D2C]">pocket-friendly</span> prices
              </h1>
              <p className="text-[#888780] text-base sm:text-lg mb-8 max-w-md mx-auto md:mx-0">
                Earrings, necklaces &amp; more starting from <span className="font-bold text-[#2C2C2A]">₹299</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <Link id="hero-shop-now" href="/shop" className="px-8 py-3.5 rounded-full bg-[#2C2C2A] text-white font-semibold text-sm hover:bg-[#3d3d3a] active:scale-95 transition-all duration-200 shadow-lg shadow-charcoal/20">
                  Shop now →
                </Link>
                <Link id="hero-lookbook" href="/shop" className="px-8 py-3.5 rounded-full border-2 border-[#2C2C2A] text-[#2C2C2A] font-semibold text-sm hover:bg-[#2C2C2A] hover:text-white active:scale-95 transition-all duration-200">
                  Explore Collections
                </Link>
              </div>
            </div>

            <div className="flex-shrink-0 relative w-64 h-64 sm:w-80 sm:h-80 group">
              {products.length > 0 && products[0].images && products[0].images.length > 0 ? (
                <Link href={`/product/${products[0].id}`} className="block relative w-full h-full">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F5D6E2] to-[#8B1D2C]/20 animate-pulse" style={{ animationDuration: "4s" }} />
                  <div className="absolute top-4 left-4 right-4 bottom-4 rounded-full bg-white shadow-2xl overflow-hidden flex items-center justify-center border-4 border-white/50 group-hover:scale-105 transition-transform duration-500 p-6 sm:p-10">
                    <img
                      src={products[0].images[0].image_url}
                      alt={products[0].name}
                      className="w-full h-full object-cover select-none"
                    />
                    <div className="absolute bottom-6 right-6 bg-[#2C2C2A] text-white px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-xl animate-bounce">
                      ₹{products[0].price}
                    </div>
                  </div>
                  <div className="absolute -top-2 -right-2 w-12 h-12 rounded-full bg-[#8B1D2C]/30 backdrop-blur-md animate-float" />
                  <div className="absolute -bottom-2 -left-2 w-16 h-16 rounded-full bg-amber-200/40 animate-float" style={{ animationDelay: "1s" }} />
                </Link>
              ) : (
                <>
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F5D6E2] to-[#8B1D2C]/20 animate-pulse" style={{ animationDuration: "3s" }} />
                  <div className="absolute top-6 left-6 right-6 bottom-6 rounded-full bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center shadow-xl">
                    <div className="text-7xl select-none">💍</div>
                  </div>
                  <div className="absolute -top-3 -right-3 w-14 h-14 rounded-full bg-[#8B1D2C]/25 backdrop-blur-sm" />
                  <div className="absolute -bottom-4 -left-4 w-10 h-10 rounded-full bg-amber-300/40" />
                  <div className="absolute top-1/2 -right-8 w-6 h-6 rounded-full bg-[#8B1D2C]/40" />
                </>
              )}
            </div>
          </div>
          <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#8B1D2C]/8 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-0 w-60 h-60 rounded-full bg-amber-200/20 blur-3xl" />
        </section>

        {/* ── CATEGORY GRID ── */}
        <section className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[#8B1D2C] text-xs font-semibold uppercase tracking-widest mb-1">Browse by style</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2C2A]">Shop by Category</h2>
            </div>
            <Link id="cat-view-all" href="/shop" className="text-sm font-medium text-[#8B1D2C] hover:underline underline-offset-2">View all</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {CATEGORY_CARDS.map(cat => (
              <Link
                key={cat.name}
                id={`cat-card-${cat.name.toLowerCase()}`}
                href={`/category/${cat.name.toLowerCase()}`}
                className={`group ${cat.bg} ${cat.ring} ring-1 rounded-2xl p-5 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-center`}
              >
                <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300">
                  {cat.emoji}
                </div>
                <div>
                  <p className="font-semibold text-[#2C2C2A] text-sm">{cat.name}</p>
                  <p className="text-[#888780] text-xs mt-0.5">{cat.count} styles</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── TRENDING PRODUCTS ── */}
        <section className="max-w-6xl mx-auto px-4 py-4 pb-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-[#8B1D2C] text-xs font-semibold uppercase tracking-widest mb-1">Handpicked for you</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C2C2A]">Trending Now</h2>
            </div>
            <Link id="products-view-all" href="/shop" className="text-sm font-medium text-[#8B1D2C] hover:underline underline-offset-2">View all →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 sm:gap-3">
            {loading ? (
              <div className="col-span-full py-10 flex justify-center">
                <Loader size="md" />
              </div>
            ) : products.length > 0 ? (
              products.map(p => <ProductCard key={p.id} p={p} />)
            ) : (
              <div className="col-span-full py-10 text-center text-[#888780]">No products found.</div>
            )}
          </div>
        </section>

        {/* ── OFFER BANNER ── */}
        <section className="px-4 py-6">
          <div className="max-w-6xl mx-auto rounded-3xl bg-[#2C2C2A] px-6 py-10 sm:px-12 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-[#8B1D2C]/15 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-8 right-20 w-32 h-32 rounded-full bg-white/5 blur-2xl pointer-events-none" />
            <div className="text-center sm:text-left relative z-10">
              <p className="text-[#8B1D2C] text-xs font-bold uppercase tracking-widest mb-2">Limited time offer</p>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight mb-2">
                Buy 2 Get 1 <span className="text-[#8B1D2C]">Free</span><br className="hidden sm:block" /> on all earrings
              </h3>
              <p className="text-white/60 text-sm">Use code <span className="text-white font-semibold bg-white/10 px-2 py-0.5 rounded">EARRING3</span> at checkout</p>
            </div>
            <Link
              id="banner-shop-now"
              href="/shop?category=earrings"
              className="relative z-10 flex-shrink-0 px-8 py-3.5 rounded-full bg-[#8B1D2C] text-white font-bold text-sm hover:bg-[#B8426A] active:scale-95 transition-all duration-200 shadow-lg shadow-rose-900/30 whitespace-nowrap"
            >
              Shop earrings →
            </Link>
          </div>
        </section>

        {/* ── TRUST BADGES ── */}
        <section className="max-w-6xl mx-auto px-4 py-10">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
              {TRUST.map((t, i) => (
                <div key={i} className="flex flex-col items-center text-center gap-2 py-7 px-6">
                  <span className="text-3xl">{t.icon}</span>
                  <p className="font-semibold text-[#2C2C2A] text-sm">{t.title}</p>
                  <p className="text-[#888780] text-xs">{t.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-[#2C2C2A] text-white mt-4">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <div>
              <p className="font-serif text-2xl font-bold mb-2">
                Kanchan <span className="text-[#8B1D2C]">Jewels</span>
              </p>
              <p className="text-white/50 text-sm leading-relaxed mb-4">
                Premium imitation jewellery at prices that make you smile. Handcrafted designs for every occasion.
              </p>
              <div className="flex gap-3">
                <a id="footer-instagram" href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#8B1D2C] flex items-center justify-center transition-colors text-sm">📸</a>
                <a id="footer-whatsapp" href="#" className="w-9 h-9 rounded-full bg-white/10 hover:bg-green-600 flex items-center justify-center transition-colors text-sm">💬</a>
              </div>
            </div>
            <div>
              <p className="font-semibold text-sm uppercase tracking-widest text-white/40 mb-4">Company</p>
              <ul className="space-y-2.5">
                {["About us", "Contact", "Return Policy", "Privacy Policy"].map(l => (
                  <li key={l}>
                    <Link href="#" className="text-white/60 hover:text-white text-sm transition-colors">{l}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-sm uppercase tracking-widest text-white/40 mb-4">Stay updated</p>
              <div className="flex gap-2">
                <input type="email" placeholder="your@email.com" className="flex-1 px-3 py-2 rounded-lg bg-white/10 text-white placeholder-white/30 text-sm border border-white/10 focus:border-[#8B1D2C] outline-none" />
                <button className="px-4 py-2 rounded-lg bg-[#8B1D2C] text-white text-sm font-semibold hover:bg-[#B8426A]">Go</button>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-white/30 text-xs">
            <p>© 2024 Kanchan Jewels. All rights reserved.</p>
            <p>Made with 💎 for Indian shoppers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
