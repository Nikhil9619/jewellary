"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/cartStore";
import { toast } from "react-hot-toast";

const PAY_METHODS = [
  { icon: "📲", label: "UPI" },
  { icon: "💰", label: "COD" },
  { icon: "💳", label: "Cards" },
  { icon: "📅", label: "EMI" },
  { icon: "🏦", label: "Net Banking" },
];

export default function CartPage() {
  const { items, coupon, removeItem, updateQty, applyCoupon, removeCoupon } = useCartStore();
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [validating, setValidating] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = subtotal >= 499 ? 0 : 49;
  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, subtotal + delivery - discount);

  const handleCoupon = async () => {
    const c = code.trim().toUpperCase();
    if (!c) return;
    setValidating(true);
    setCouponMsg({ text: "Validating...", ok: true });
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: c, amount_paise: subtotal * 100 }),
      });
      const data = await res.json();
      if (data.valid) {
        applyCoupon(c, data.discount / 100);
        setCouponMsg({ text: `✅ ${data.message}`, ok: true });
        toast.success(data.message);
      } else {
        removeCoupon();
        setCouponMsg({ text: `❌ ${data.message}`, ok: false });
        toast.error(data.message);
      }
    } catch (e) {
      removeCoupon();
      setCouponMsg({ text: "❌ Failed to validate coupon.", ok: false });
    } finally {
      setValidating(false);
    }
  };

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F9F7F4] flex flex-col items-center justify-center gap-6 px-4">
        <div className="text-8xl">🛒</div>
        <h2 className="font-serif text-2xl font-bold text-[#2C2C2A]">Your cart is empty</h2>
        <p className="text-[#888780] text-sm text-center max-w-xs">Looks like you haven't added anything yet. Explore our collections!</p>
        <Link href="/" className="px-8 py-3 rounded-full bg-[#2C2C2A] text-white font-semibold text-sm hover:bg-[#3d3d3a] transition-colors">
          Start shopping →
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full bg-[#8B1D2C] flex items-center justify-center text-white text-base font-serif italic shadow-sm group-hover:scale-105 transition-transform">
              K
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg font-bold text-[#2C2C2A] tracking-tight">Kanchan <span className="text-[#8B1D2C]">Jewels</span></span>
              <span className="text-[7px] uppercase tracking-[0.2em] text-[#888780] font-semibold mt-0.5">Imitation Jewellery</span>
            </div>
          </Link>
          <span className="text-xs text-[#888780] font-medium hidden sm:block">Cart ({items.length} items)</span>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── LEFT: Items ─────────────────────────────────────────────────── */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Payment method pills */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-[#888780] font-medium mb-3">Accepted payment methods</p>
            <div className="flex gap-3 flex-wrap">
              {PAY_METHODS.map(m => (
                <div key={m.label} className="flex items-center gap-1.5 bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5">
                  <span className="text-base">{m.icon}</span>
                  <span className="text-xs font-medium text-[#2C2C2A]">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cart items */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
            {items.map((item) => (
              <div key={`${item.id}-${item.variant}`} className="flex gap-4 p-4 items-start">
                <div className={`${item.bg} w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0`}>
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#2C2C2A] leading-snug mb-0.5">{item.name}</p>
                  <p className="text-xs text-[#888780] mb-2">Variant: {item.variant}</p>
                  <div className="flex items-center gap-3">
                    {/* Qty controls */}
                    <div className="inline-flex items-center border border-gray-200 rounded-lg overflow-hidden">
                      <button onClick={() => updateQty(item.id, item.variant, item.qty - 1)} className="w-8 h-8 flex items-center justify-center text-[#2C2C2A] hover:bg-gray-50 transition-colors text-lg font-medium">−</button>
                      <span className="w-8 text-center text-sm font-semibold text-[#2C2C2A]">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.variant, item.qty + 1)} className="w-8 h-8 flex items-center justify-center text-[#2C2C2A] hover:bg-gray-50 transition-colors text-lg font-medium">+</button>
                    </div>
                    {/* Price */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#2C2C2A]">₹{item.price * item.qty}</span>
                      <span className="text-xs text-[#888780] line-through">₹{item.mrp * item.qty}</span>
                    </div>
                  </div>
                </div>
                {/* Remove */}
                <button
                  id={`remove-${item.id}`}
                  onClick={() => { removeItem(item.id, item.variant); toast.success("Item removed"); }}
                  className="p-2 rounded-lg hover:bg-red-50 group transition-colors"
                  aria-label="Remove item"
                >
                  <svg className="w-4 h-4 text-gray-300 group-hover:text-red-400 transition-colors" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-sm font-semibold text-[#2C2C2A] mb-3">Have a coupon?</p>
            {coupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                <span className="text-sm font-medium text-emerald-700">{couponMsg?.text}</span>
                <button onClick={() => { removeCoupon(); setCouponMsg(null); setCode(""); }} className="text-xs text-red-400 hover:text-red-600 font-semibold transition-colors">Remove</button>
              </div>
            ) : (
              <>
                <div className="flex gap-2">
                  <input
                    id="coupon-input"
                    type="text"
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    onKeyDown={e => e.key === "Enter" && handleCoupon()}
                    placeholder="Enter coupon code"
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-[#2C2C2A] placeholder-gray-300 focus:outline-none focus:border-[#D4537E] transition-colors uppercase tracking-wider"
                  />
                  <button id="btn-apply-coupon" onClick={handleCoupon} disabled={validating} className="px-5 py-2.5 rounded-xl bg-[#D4537E] text-white text-sm font-semibold hover:bg-[#B8426A] transition-colors disabled:opacity-50">{validating ? "..." : "Apply"}</button>
                </div>
                {couponMsg && !couponMsg.ok && <p className="text-xs text-red-500 mt-2">{couponMsg.text}</p>}
                <p className="text-xs text-[#888780] mt-2">Try: <span className="font-mono font-semibold text-[#D4537E]">DIWALI20</span> · <span className="font-mono font-semibold text-[#D4537E]">SAVE50</span> · <span className="font-mono font-semibold text-[#D4537E]">FIRST10</span></p>
              </>
            )}
          </div>
        </div>

        {/* ── RIGHT: Order summary ─────────────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-20">
            <h2 className="font-semibold text-[#2C2C2A] mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm pb-4 border-b border-gray-50">
              <div className="flex justify-between text-[#888780]">
                <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span className="text-[#2C2C2A] font-medium">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#888780]">
                <span>Delivery</span>
                {delivery === 0
                  ? <span className="text-emerald-600 font-medium">FREE ✅</span>
                  : <span className="text-[#2C2C2A] font-medium">₹{delivery}</span>}
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon ({coupon?.code})</span>
                  <span>−₹{discount}</span>
                </div>
              )}
            </div>
            <div className="flex justify-between text-base font-bold text-[#2C2C2A] pt-4 mb-5">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
            {delivery > 0 && (
              <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mb-4">
                Add ₹{499 - subtotal} more for <span className="font-semibold">FREE delivery</span>
              </p>
            )}
            <Link
              id="btn-proceed-checkout"
              href="/checkout"
              className="block w-full py-3.5 rounded-xl bg-[#2C2C2A] text-white font-bold text-sm text-center hover:bg-[#3d3d3a] active:scale-95 transition-all duration-200 shadow-lg"
            >
              Proceed to checkout →
            </Link>
            <Link href="/" className="block mt-3 text-center text-xs text-[#888780] hover:text-[#D4537E] transition-colors">
              ← Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
