import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Order Confirmed! | Kanchan Jewels" };

interface Props { params: { orderId: string }; searchParams: { method?: string; total?: string }; }

export default function OrderSuccessPage({ params, searchParams }: Props) {
  const { orderId } = params;
  const method = searchParams.method ?? "online";
  const total  = searchParams.total  ?? "0";

  const est = new Date(Date.now() + 5 * 86400000).toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long",
  });

  const waText = encodeURIComponent(
    `🎉 I just ordered from Kanchan Jewels! Beautiful imitation jewellery at amazing prices. Check them out at kanchanjewels.com 💍✨`
  );

  return (
    <div className="min-h-screen bg-[#F9F7F4] flex flex-col items-center justify-center px-4 py-12">
      {/* Confetti ring */}
      <div className="relative w-28 h-28 mb-6">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#F5D6E2] to-[#D4537E]/30 animate-pulse" style={{animationDuration:"2s"}}/>
        <div className="absolute inset-3 rounded-full bg-white flex items-center justify-center shadow-lg">
          <span className="text-5xl">🎉</span>
        </div>
      </div>

      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2C2C2A] mb-2 text-center">Order Placed!</h1>
      <p className="text-[#888780] text-center mb-6 max-w-sm">
        {method==="cod"
          ? "Your order is confirmed! Pay in cash when it arrives."
          : "Payment received! Your jewelry is being packed with love. 💝"}
      </p>

      {/* Order info card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 w-full max-w-sm mb-6">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#888780]">Order ID</span>
            <span className="font-mono font-semibold text-[#2C2C2A] text-xs">{orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888780]">Amount</span>
            <span className="font-bold text-[#2C2C2A]">₹{total}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888780]">Payment</span>
            <span className="text-[#2C2C2A] font-medium capitalize">{method==="cod"?"Cash on Delivery":"Online"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#888780]">Est. Delivery</span>
            <span className="text-emerald-600 font-semibold">{est}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm mb-4">
        <Link id="btn-track-order" href={`/orders/${orderId}`}
          className="flex-1 py-3 rounded-xl border-2 border-[#2C2C2A] text-[#2C2C2A] font-semibold text-sm text-center hover:bg-[#2C2C2A] hover:text-white transition-all">
          📦 Track Order
        </Link>
        <Link id="btn-continue-shopping" href="/"
          className="flex-1 py-3 rounded-xl bg-[#2C2C2A] text-white font-semibold text-sm text-center hover:bg-[#3d3d3a] transition-colors">
          Continue Shopping →
        </Link>
      </div>

      {/* WhatsApp share */}
      <a id="btn-whatsapp-share"
        href={`https://wa.me/?text=${waText}`}
        target="_blank" rel="noreferrer"
        className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-green-500 text-white text-sm font-semibold hover:bg-green-600 active:scale-95 transition-all shadow-md shadow-green-500/30"
      >
        <span className="text-lg">💬</span> Share on WhatsApp
      </a>

      <p className="text-xs text-[#888780] mt-8 text-center max-w-xs">
        A confirmation SMS will be sent to your registered number. For support, reach us on WhatsApp.
      </p>
    </div>
  );
}
