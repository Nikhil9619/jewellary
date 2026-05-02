"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const Sk = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`} />
);

const STATUS_BADGE: Record<string, string> = {
  placed:    "bg-gray-100 text-gray-600",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-600",
};

interface OrderStat  { today: number; month_revenue: number; pending: number; shipped: number }
interface ProductStat { total: number; out_of_stock: number; low_stock: number; featured: number }
interface RecentOrder { id: number; customer: string; final_amount: number; order_status: string; created_at: string; }

function fmtRupees(paise: number) {
  const r = paise / 100;
  return r >= 100000 ? `₹${(r / 100000).toFixed(1)}L` : `₹${r.toLocaleString('en-IN')}`;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [orderStats,   setOrderStats]   = useState<OrderStat | null>(null);
  const [productStats, setProductStats] = useState<ProductStat | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(r => r.json())
      .then(({ success, data, error: e }) => {
        if (!success) { setError(e ?? "Failed to load stats"); return; }
        setOrderStats(data.orderStats);
        setProductStats(data.productStats);
        setRecentOrders(data.recentOrders ?? []);
      })
      .catch(() => setError("Could not reach API"))
      .finally(() => setLoading(false));
  }, []);

  const STATS = orderStats && productStats ? [
    { label: "Orders Today",       value: String(orderStats.today ?? 0),         sub: `${orderStats.pending ?? 0} pending`,         icon: "📦", color: "bg-blue-50   border-blue-100   text-blue-600"   },
    { label: "Revenue This Month", value: fmtRupees(orderStats.month_revenue ?? 0), sub: "Paid orders only",                         icon: "💰", color: "bg-emerald-50 border-emerald-100 text-emerald-600" },
    { label: "Low Stock Alerts",   value: String(productStats.low_stock ?? 0),    sub: `${productStats.out_of_stock ?? 0} out of stock`, icon: "⚠️", color: "bg-amber-50   border-amber-100   text-amber-600"   },
    { label: "Total Products",     value: String(productStats.total ?? 0),        sub: `${productStats.featured ?? 0} featured`,     icon: "💎", color: "bg-rose-50    border-rose-100    text-[#D4537E]"   },
  ] : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#2C2C2A]">Dashboard</h2>
          <p className="text-xs text-[#888780] mt-0.5">
            {loading ? "Loading…" : error ? "⚠ Some data unavailable" : "Welcome back, Admin 👋"}
          </p>
        </div>
        <Link href="/admin/products/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4537E] text-white text-sm font-semibold hover:bg-[#B8426A] transition-colors shadow-sm">
          + Add Product
        </Link>
      </div>

      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-sm px-4 py-3 rounded-xl">
          ⚠ {error} — using database at <code className="font-mono text-xs">jewelry.db</code>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading || !STATS
          ? Array(4).fill(0).map((_,i) => <Sk key={i} className="h-24" />)
          : STATS.map(s => (
            <div key={s.label} className={`${s.color} border rounded-2xl p-4`}>
              <div className="flex items-start justify-between mb-2">
                <span className="text-2xl">{s.icon}</span>
                <span className="text-2xl font-bold text-[#2C2C2A]">{s.value}</span>
              </div>
              <p className="text-xs font-semibold text-[#2C2C2A]">{s.label}</p>
              <p className="text-xs text-[#888780] mt-0.5">{s.sub}</p>
            </div>
          ))
        }
      </div>

      {/* Quick links */}
      <div className="flex gap-3 flex-wrap">
        {[
          { href:"/admin/products/new", label:"+ Add Product",    style:"bg-[#2C2C2A] text-white" },
          { href:"/admin/orders",       label:"📦 View Orders",   style:"bg-white border border-gray-200 text-[#2C2C2A]" },
          { href:"/admin/coupons",      label:"🏷️ Manage Coupons", style:"bg-white border border-gray-200 text-[#2C2C2A]" },
        ].map(l => (
          <Link key={l.href} href={l.href} className={`${l.style} px-4 py-2 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity`}>{l.label}</Link>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <h3 className="font-semibold text-[#2C2C2A]">Recent Orders</h3>
          <Link href="/admin/orders" className="text-xs text-[#D4537E] font-medium hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>{["Order ID","Customer","Amount","Status","Date"].map(h=>(
                <th key={h} className="text-left text-xs text-[#888780] font-semibold px-4 py-3">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array(5).fill(0).map((_,i)=>(
                  <tr key={i}>{Array(5).fill(0).map((_,j)=>(
                    <td key={j} className="px-4 py-3"><Sk className="h-4 w-20"/></td>
                  ))}</tr>
                ))
                : recentOrders.length === 0
                  ? <tr><td colSpan={5} className="px-4 py-8 text-center text-[#888780] text-sm">No orders yet.</td></tr>
                  : recentOrders.map(o => (
                    <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#2C2C2A]">#{o.id}</td>
                      <td className="px-4 py-3 text-[#2C2C2A]">{o.customer ?? "Guest"}</td>
                      <td className="px-4 py-3 font-semibold text-[#2C2C2A]">{fmtRupees(o.final_amount)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_BADGE[o.order_status] ?? "bg-gray-100 text-gray-600"}`}>{o.order_status}</span>
                      </td>
                      <td className="px-4 py-3 text-[#888780] text-xs">{new Date(o.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
