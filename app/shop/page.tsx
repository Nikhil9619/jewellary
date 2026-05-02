"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import Loader from "@/components/ui/Loader";
import Navbar from "@/components/Navbar";

export default function ShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/products?all=1")
      .then(r => r.json())
      .then(({ success, data, error: e }) => {
        if (success) {
          setProducts(data.map((p: any, i: number) => {
            const disc = Math.round(((p.mrp - p.price) / p.mrp) * 100);
            const BGS = ["bg-amber-50", "bg-rose-50", "bg-purple-50", "bg-blue-50", "bg-green-50", "bg-yellow-50", "bg-pink-50", "bg-teal-50"];
            const ACCENTS = ["from-amber-100", "from-rose-100", "from-purple-100", "from-blue-100", "from-green-100", "from-yellow-100", "from-pink-100", "from-teal-100"];
            return {
              id: p.id,
              name: p.name,
              price: p.price / 100,
              mrp: p.mrp / 100,
              rating: 4.5 + (Math.random() * 0.5),
              review_count: Math.floor(Math.random() * 300) + 50,
              badge: disc > 0 ? `${disc}% OFF` : "New",
              badgeColor: disc > 0 ? "bg-[#8B1D2C]" : "bg-[#2C2C2A]",
              bg: BGS[i % BGS.length],
              accent: ACCENTS[i % ACCENTS.length],
              images: p.images
            };
          }));
        } else {
          setError(e);
        }
      })
      .catch(() => setError("Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-serif text-4xl font-bold text-[#2C2C2A]">All Collections</h1>
          <p className="text-[#888780] mt-2">Discover our beautifully crafted jewelry pieces.</p>
        </div>

        {error && <p className="text-red-500 bg-red-50 p-4 rounded-xl">{error}</p>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {loading ? (
            <div className="col-span-full py-20 flex flex-col items-center gap-4">
              <Loader size="lg" />
              <p className="text-[#888780] text-sm animate-pulse">Loading collection...</p>
            </div>
          ) : products.length > 0 ? (
            products.map(p => <ProductCard key={p.id} p={p} />)
          ) : (
            <div className="col-span-full py-20 text-center text-[#888780]">No products found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
