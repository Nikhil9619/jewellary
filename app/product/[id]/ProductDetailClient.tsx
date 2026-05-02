"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCartStore } from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";
import { toast } from "react-hot-toast";
import type { Product, Review, RelatedProduct } from "@/types/product";

// Lazy-load zoom to avoid SSR issues
const Zoom = dynamic(() => import("react-medium-image-zoom").then(m => m.default), { ssr: false });

// ── Helpers ───────────────────────────────────────────────────────────────────
function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "lg" }) {
  const sz = size === "lg" ? "w-5 h-5" : "w-3.5 h-3.5";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} className={`${sz} ${s <= Math.round(rating) ? "text-amber-400" : "text-gray-200"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function RatingBar({ star, count, total }: { star: number; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-xs text-[#888780]">
      <span className="w-4 text-right">{star}★</span>
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className="h-full bg-amber-400 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-6">{count}</span>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
interface Props {
  product: Product;
  reviews: Review[];
  related: RelatedProduct[];
}

export default function ProductDetailClient({ product, reviews, related }: Props) {
  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[1] ?? "");
  const [qty, setQty] = useState(1);
  const toggleWish = useWishlistStore(s => s.toggleItem);
  const isInWishlist = useWishlistStore(s => s.isInWishlist(String(product.id)));
  const [pincode, setPincode] = useState("");
  const [deliveryMsg, setDeliveryMsg] = useState("");
  const [specsOpen, setSpecsOpen] = useState(true);
  const [descExpanded, setDescExpanded] = useState(false);
  const [visibleReviews, setVisibleReviews] = useState(3);
  const [reviewModal, setReviewModal] = useState(false);
  const reviewsRef = useRef<HTMLDivElement>(null);

  const disc = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const addItem = useCartStore(s => s.addItem);

  const handleAddCart = () => {
    addItem({
      id: String(product.id),
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      emoji: "💎", // Fallback, could use image
      bg: "bg-rose-50",
      variant: selectedSize || "Standard"
    });
    toast.success(`${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    handleAddCart();
    window.location.href = "/cart";
  };

  // Rating breakdown (synthetic from review_count)
  const breakdown = [
    { star: 5, count: Math.round(reviews.filter(r => r.rating === 5).length || product.review_count * 0.62) },
    { star: 4, count: Math.round(reviews.filter(r => r.rating === 4).length || product.review_count * 0.22) },
    { star: 3, count: Math.round(reviews.filter(r => r.rating === 3).length || product.review_count * 0.09) },
    { star: 2, count: Math.round(reviews.filter(r => r.rating === 2).length || product.review_count * 0.04) },
    { star: 1, count: Math.round(reviews.filter(r => r.rating === 1).length || product.review_count * 0.03) },
  ];

  const handlePincode = () => {
    if (pincode.length !== 6) { setDeliveryMsg("Please enter a valid 6-digit pincode."); return; }
    setDeliveryMsg("✅ Delivery by " + new Date(Date.now() + 4 * 86400000).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
  };

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-full bg-[#8B1D2C] flex items-center justify-center text-white text-sm font-serif italic shadow-sm group-hover:scale-105 transition-transform">
              K
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-base font-bold text-[#2C2C2A] tracking-tight">Kanchan <span className="text-[#8B1D2C]">Jewels</span></span>
            </div>
          </Link>
          <span className="text-gray-300 text-lg">/</span>
          <span className="text-sm text-[#888780] truncate max-w-[200px]">{product.name}</span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* ── TOP GRID: Image + Info ── */}
        <div className="flex flex-col lg:flex-row gap-8 mb-12">

          {/* ── IMAGE GALLERY ── */}
          <div className="lg:w-1/2">
            {/* Main Image */}
            <div className="relative rounded-2xl overflow-hidden bg-white border border-gray-100 aspect-square mb-3 shadow-sm bg-gray-50">
              <Zoom>
                {product.images[activeImg]?.url?.startsWith("/") || product.images[activeImg]?.url?.startsWith("http") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.images[activeImg].url} alt={product.name} className="w-full h-full object-cover select-none cursor-zoom-in" style={{ aspectRatio: '1/1' }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-9xl select-none cursor-zoom-in" style={{ aspectRatio: '1/1' }}>
                    {product.images[activeImg]?.url ?? "💎"}
                  </div>
                )}
              </Zoom>
              {product.badge && (
                <span className="absolute top-3 left-3 bg-[#8B1D2C] text-white text-xs font-bold px-3 py-1 rounded-full">
                  {product.badge}
                </span>
              )}
              {/* Prev/Next */}
              {activeImg > 0 && (
                <button onClick={() => setActiveImg(i => i - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur shadow flex items-center justify-center hover:bg-white transition-colors">
                  <svg className="w-4 h-4 text-[#2C2C2A]" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                </button>
              )}
              {activeImg < product.images.length - 1 && (
                <button onClick={() => setActiveImg(i => i + 1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur shadow flex items-center justify-center hover:bg-white transition-colors">
                  <svg className="w-4 h-4 text-[#2C2C2A]" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                </button>
              )}
            </div>
            {/* Thumbnails */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {product.images.map((img, i) => (
                <button
                  key={img.id || i}
                  onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl border-2 bg-white flex items-center justify-center overflow-hidden transition-all ${activeImg === i ? "border-[#8B1D2C] shadow-md" : "border-gray-100 hover:border-gray-300"}`}
                >
                  {img.url?.startsWith("/") || img.url?.startsWith("http") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">{img.url ?? "💎"}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* ── PRODUCT INFO ── */}
          <div className="lg:w-1/2 flex flex-col gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#8B1D2C] mb-1">{product.category}</p>
              <h1 className="text-[22px] font-medium text-[#2C2C2A] leading-snug mb-3">{product.name}</h1>

              {/* Rating row */}
              <button
                onClick={() => reviewsRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <Stars rating={product.rating} />
                <span className="text-sm font-semibold text-[#2C2C2A]">{product.rating}</span>
                <span className="text-sm text-[#888780]">· {product.review_count} reviews</span>
              </button>
            </div>

            {/* Price */}
            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold text-[#2C2C2A]">₹{product.price}</span>
              <span className="text-lg text-[#888780] line-through pb-0.5">₹{product.mrp}</span>
              <span className="pb-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold border border-emerald-200">
                Save {disc}%
              </span>
            </div>

            {/* Size selector */}
            {product.sizes?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-[#2C2C2A] mb-2">
                  Size: <span className="text-[#888780] font-normal">{selectedSize}</span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map(s => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${selectedSize === s ? "border-[#2C2C2A] bg-[#2C2C2A] text-white" : "border-gray-200 text-[#888780] hover:border-gray-400"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <p className="text-sm font-medium text-[#2C2C2A] mb-2">Quantity</p>
              <div className="inline-flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-lg font-medium text-[#2C2C2A] hover:bg-gray-50 transition-colors"
                >−</button>
                <span className="w-10 text-center text-sm font-semibold text-[#2C2C2A]">{qty}</span>
                <button
                  onClick={() => setQty(q => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-lg font-medium text-[#2C2C2A] hover:bg-gray-50 transition-colors"
                >+</button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button id="btn-add-cart" onClick={handleAddCart} className="flex-1 py-3.5 rounded-xl border-2 border-[#2C2C2A] text-[#2C2C2A] font-semibold text-sm hover:bg-[#2C2C2A] hover:text-white transition-all duration-200 active:scale-95">
                Add to cart
              </button>
              <button id="btn-buy-now" onClick={handleBuyNow} className="flex-1 py-3.5 rounded-xl bg-[#2C2C2A] text-white font-semibold text-sm hover:bg-[#3d3d3a] transition-all duration-200 active:scale-95 shadow-lg shadow-charcoal/20">
                Buy now →
              </button>
            </div>

            {/* Wishlist */}
            {/* Wishlist */}
            <button
              id="btn-wishlist"
              onClick={() => {
                toggleWish({
                  id: String(product.id),
                  name: product.name,
                  price: product.price,
                  mrp: product.mrp,
                  image: product.images?.[0]?.url || ""
                });
                if (!isInWishlist) toast.success("Added to wishlist! ❤️");
              }}
              className="flex items-center gap-2 text-sm font-medium text-[#888780] hover:text-[#8B1D2C] transition-colors self-start"
            >
              <svg className={`w-5 h-5 transition-colors ${isInWishlist ? "text-[#8B1D2C] fill-[#8B1D2C]" : "text-gray-400"}`} fill={isInWishlist ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {isInWishlist ? "Saved to wishlist" : "Save for later"}
            </button>
          </div>
        </div>

        {/* ── PRODUCT SPECS ── */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6 overflow-hidden">
          <button
            onClick={() => setSpecsOpen(o => !o)}
            className="w-full flex items-center justify-between px-5 py-4 text-left"
          >
            <h2 className="font-semibold text-[#2C2C2A]">Product Details</h2>
            <svg className={`w-5 h-5 text-[#888780] transition-transform duration-300 ${specsOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {specsOpen && (
            <div className="px-5 pb-5 border-t border-gray-50">
              {/* Description */}
              <div className="py-4 border-b border-gray-50">
                <p className={`text-sm text-[#888780] leading-relaxed ${!descExpanded ? "line-clamp-3" : ""}`}>
                  {product.description}
                </p>
                <button onClick={() => setDescExpanded(e => !e)} className="text-xs font-semibold text-[#8B1D2C] mt-1 hover:underline">
                  {descExpanded ? "Read less" : "Read more"}
                </button>
              </div>
              {/* Specs grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                {product.specs.map(s => (
                  <div key={s.label} className="flex gap-2">
                    <span className="text-xs font-semibold text-[#2C2C2A] w-20 flex-shrink-0">{s.label}</span>
                    <span className="text-xs text-[#888780]">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ── DELIVERY INFO ── */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6 p-5">
          <h2 className="font-semibold text-[#2C2C2A] mb-4">Delivery & Returns</h2>
          <div className="flex gap-2 mb-3">
            <input
              id="input-pincode"
              type="number"
              maxLength={6}
              value={pincode}
              onChange={e => setPincode(e.target.value.slice(0, 6))}
              placeholder="Enter pincode"
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-[#2C2C2A] placeholder-gray-300 focus:outline-none focus:border-[#8B1D2C] transition-colors"
            />
            <button
              id="btn-check-pincode"
              onClick={handlePincode}
              className="px-4 py-2.5 rounded-xl bg-[#2C2C2A] text-white text-sm font-semibold hover:bg-[#3d3d3a] transition-colors"
            >
              Check
            </button>
          </div>
          {deliveryMsg && <p className="text-xs text-[#2C2C2A] mb-3 font-medium">{deliveryMsg}</p>}
          <div className="space-y-2.5">
            {[
              { icon: "🚚", text: "Free delivery on orders above ₹499" },
              { icon: "↩️", text: "Easy 14-day returns & exchanges" },
              { icon: "💸", text: "Cash on delivery available" },
            ].map(item => (
              <div key={item.text} className="flex items-center gap-2.5 text-sm text-[#888780]">
                <span className="text-base">{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── REVIEWS ── */}
        <section ref={reviewsRef} className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6 p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-[#2C2C2A]">Customer Reviews</h2>
            <button
              id="btn-write-review"
              onClick={() => setReviewModal(true)}
              className="text-xs font-semibold text-[#8B1D2C] border border-[#8B1D2C] px-3 py-1.5 rounded-full hover:bg-[#8B1D2C] hover:text-white transition-colors"
            >
              Write a review
            </button>
          </div>

          {/* Summary */}
          <div className="flex flex-col sm:flex-row gap-6 mb-6 pb-6 border-b border-gray-50">
            <div className="flex flex-col items-center justify-center sm:w-32">
              <span className="text-5xl font-bold text-[#2C2C2A]">{product.rating}</span>
              <Stars rating={product.rating} size="lg" />
              <span className="text-xs text-[#888780] mt-1">{product.review_count} reviews</span>
            </div>
            <div className="flex-1 flex flex-col gap-1.5">
              {breakdown.map(b => (
                <RatingBar key={b.star} star={b.star} count={b.count} total={product.review_count} />
              ))}
            </div>
          </div>

          {/* Review cards */}
          <div className="space-y-4">
            {reviews.slice(0, visibleReviews).map(r => (
              <div key={r.id} className="pb-4 border-b border-gray-50 last:border-0">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#F5D6E2] flex items-center justify-center text-xs font-bold text-[#8B1D2C] flex-shrink-0">
                    {r.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="text-sm font-semibold text-[#2C2C2A]">{r.author}</span>
                      {r.verified && <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">Verified</span>}
                      <span className="text-xs text-[#888780] ml-auto">{r.date}</span>
                    </div>
                    <Stars rating={r.rating} />
                    <p className="text-sm text-[#888780] mt-1.5 leading-relaxed">{r.comment}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {visibleReviews < reviews.length && (
            <button
              id="btn-load-more"
              onClick={() => setVisibleReviews(v => v + 3)}
              className="mt-4 w-full py-2.5 text-sm font-medium text-[#8B1D2C] border border-[#8B1D2C]/30 rounded-xl hover:bg-[#8B1D2C]/5 transition-colors"
            >
              Load more reviews
            </button>
          )}
        </section>

        {/* ── RELATED PRODUCTS ── */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-bold text-[#2C2C2A]">You might also like</h2>
            <Link href="/shop" className="text-sm font-medium text-[#8B1D2C] hover:underline">View all →</Link>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {related.map(p => {
              const d = Math.round(((p.mrp - p.price) / p.mrp) * 100);
              return (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="flex-shrink-0 w-40 sm:w-48 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
                >
                  <div className={`${p.bg} h-32 sm:h-36 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform duration-300`}>
                    {p.emoji}
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-medium text-[#2C2C2A] line-clamp-2 mb-1">{p.name}</p>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#2C2C2A]">₹{p.price}</span>
                      <span className="text-xs text-[#888780] line-through">₹{p.mrp}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-[#8B1D2C]">{d}% off</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── REVIEW MODAL ── */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setReviewModal(false)} />
          <div className="relative bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-bold text-[#2C2C2A] mb-1">Write a Review</h3>
            <p className="text-sm text-[#888780] mb-4">Please login to submit your review.</p>
            <Link
              href="/login"
              className="block w-full py-3 rounded-xl bg-[#2C2C2A] text-white font-semibold text-sm text-center hover:bg-[#3d3d3a] transition-colors"
            >
              Login to continue
            </Link>
            <button onClick={() => setReviewModal(false)} className="mt-3 w-full py-2.5 text-sm text-[#888780] hover:text-[#2C2C2A] transition-colors">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
