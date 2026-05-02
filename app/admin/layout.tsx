"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/admin/dashboard", icon: "📊", label: "Dashboard"  },
  { href: "/admin/products",  icon: "💎", label: "Products"   },
  { href: "/admin/orders",    icon: "📦", label: "Orders"     },
  { href: "/admin/coupons",   icon: "🏷️", label: "Coupons"    },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`hidden md:flex flex-col bg-[#2C2C2A] text-white transition-all duration-300 ${collapsed ? "w-16" : "w-56"} flex-shrink-0`}>
        {/* Logo */}
        <div className="h-14 flex items-center px-4 border-b border-white/10 gap-3">
          {!collapsed && (
            <Link href="/admin/dashboard" className="flex flex-col leading-none">
              <span className="font-serif text-base font-bold text-white tracking-tight">Kanchan <span className="text-[#8B1D2C]">Jewels</span></span>
              <span className="text-[7px] uppercase tracking-[0.2em] text-white/40 font-semibold mt-0.5">Admin Panel</span>
            </Link>
          )}
          <button onClick={() => setCollapsed(c => !c)} className="ml-auto p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white text-xs">
            {collapsed ? "▶" : "◀"}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {NAV.map(n => {
            const active = path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? "bg-[#D4537E] text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}>
                <span className="text-base flex-shrink-0">{n.icon}</span>
                {!collapsed && <span>{n.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-white/10">
            <Link href="/" className="text-xs text-white/40 hover:text-white/70 transition-colors">← Back to store</Link>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 gap-3 shadow-sm sticky top-0 z-30">
          <div className="flex-1">
            <h1 className="text-sm font-semibold text-[#2C2C2A] capitalize">
              {NAV.find(n => path.startsWith(n.href))?.label ?? "Admin"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#D4537E] flex items-center justify-center text-white text-xs font-bold">A</div>
            <span className="text-xs text-[#888780] hidden sm:block">Admin</span>
          </div>
        </header>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 flex justify-around py-2 shadow-lg">
          {NAV.map(n => {
            const active = path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg ${active ? "text-[#D4537E]" : "text-[#888780]"}`}>
                <span className="text-xl">{n.icon}</span>
                <span className="text-[9px] font-medium">{n.label}</span>
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 p-4 sm:p-6 pb-20 md:pb-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
