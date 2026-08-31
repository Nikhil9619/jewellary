import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import Navbar from "@/components/Navbar";
import ShopByCategory from "@/components/ShopByCategory";
import HeroSection from "@/components/HeroSection";
import db from "@/lib/db";

// ─── Static Data ──────────────────────────────────────────────────────────────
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
  // 1. Fetch Hero Data
  const heroProductsRaw = db.prepare(`
    SELECT
      p.id, p.name, c.name as category, p.price, p.mrp,
      ROUND(AVG(r.rating), 1) as avg_rating,
      COUNT(r.id) as review_count
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN reviews r ON r.product_id = p.id
    WHERE p.is_featured = 1 AND p.is_active = 1 AND p.stock > 0
    GROUP BY p.id
    ORDER BY p.created_at DESC
    LIMIT 5
  `).all() as any[];

  const heroBadges = [
    { badge: "New arrival", badgeColor: "#7B1C2E" },
    { badge: "Trending", badgeColor: "#0F6E56" },
    { badge: "Best seller", badgeColor: "#854F0B" },
    { badge: "Festival pick", badgeColor: "#2C1810" },
    { badge: "Limited", badgeColor: "#C9A96E" }
  ];

  const optimizeUrl = (url: string) => {
    if (url && url.includes('/upload/')) {
      return url.replace('/upload/', '/upload/c_fill,g_auto,w_760,h_500,f_webp,q_auto/');
    }
    return url;
  };

  const slides = heroProductsRaw.map((p, i) => {
    const images = db.prepare(`SELECT image_url FROM product_images WHERE product_id = ? ORDER BY sort_order ASC`).all(p.id) as any[];
    return {
      id: p.id,
      name: p.name,
      category: p.category || "Jewellery",
      price: p.price,
      mrp: p.mrp,
      avg_rating: p.avg_rating || 4.8,
      review_count: p.review_count || 0,
      images: images.map(img => optimizeUrl(img.image_url)),
      ...heroBadges[i % heroBadges.length]
    };
  });

  // 2. Fetch Stats
  const productCountRow = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_active=1').get() as any;
  const productCount = productCountRow ? productCountRow.c : 0;
  
  const orderCountRow = db.prepare('SELECT COUNT(DISTINCT user_id) as c FROM orders').get() as any;
  const customerCount = orderCountRow ? orderCountRow.c : 0;

  // 4. Fetch Hero Campaign Setting
  let campaignImage = "https://images.unsplash.com/photo-1599643478514-4a4204561845?q=80&w=2000";
  try {
    const heroImageRow = db.prepare("SELECT value FROM settings WHERE key = 'hero_campaign_image'").get() as { value: string } | undefined;
    if (heroImageRow) campaignImage = heroImageRow.value;
  } catch (e) {
    console.log("Settings table not initialized yet.");
  }


  // 3. Fetch Trending Products
  const trendingProductsRaw = db.prepare(`
    SELECT p.* FROM products p
    WHERE p.is_featured = 1 AND p.is_active = 1
    ORDER BY p.created_at DESC
    LIMIT 8
  `).all() as any[];

  const products = trendingProductsRaw.map((p, i) => {
    const images = db.prepare(`SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC`).all(p.id) as any[];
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
      images: images,
      ...BGS[i % BGS.length]
    };
  });

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <Navbar />

      <main>
        {/* ── HERO ── */}
        <HeroSection 
          slides={slides} 
          campaignImage={campaignImage}
        />

        {/* ── CATEGORY GRID ── */}
        <ShopByCategory />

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
            {products.length > 0 ? (
              products.map((p) => <ProductCard key={p.id} p={p} />)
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
