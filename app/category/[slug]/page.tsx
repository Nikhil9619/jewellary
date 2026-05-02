"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Assuming search logic could handle category in API if we pass category name, 
    // but for now we fetch all and filter client side for simplicity, 
    // or better, implement category filtering in the API. 
    // For this robust prototype, client filter is fine if data is small.
    fetch("/api/products?all=1")
      .then(r => r.json())
      .then(({ success, data, error: e }) => {
        if (success) {
          const filtered = data.filter((p: any) => p.category_name.toLowerCase() === slug.toLowerCase());
          setProducts(filtered.map((p: any, i: number) => {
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
              badgeColor: disc > 0 ? "bg-[#D4537E]" : "bg-[#2C2C2A]",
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
  }, [slug]);

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold text-[#2C2C2A] tracking-tight">
            Jewel<span className="text-[#D4537E]">ova</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-medium text-[#888780]">
            <Link href="/" className="hover:text-[#D4537E] transition-colors">Home</Link>
            <Link href="/shop" className="hover:text-[#D4537E] transition-colors">Shop All</Link>
            <Link href="/cart" className="hover:text-[#D4537E] transition-colors">Cart</Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/shop" className="text-xs text-[#888780] hover:text-[#D4537E] mb-2 inline-block">← Back to Shop</Link>
          <h1 className="font-serif text-4xl font-bold text-[#2C2C2A] capitalize">{slug}</h1>
        </div>

        {error && <p className="text-red-500 bg-red-50 p-4 rounded-xl">{error}</p>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {loading ? (
            <div className="col-span-full py-20 text-center text-[#888780]">Loading styles...</div>
          ) : products.length > 0 ? (
            products.map(p => <ProductCard key={p.id} p={p} />)
          ) : (
            <div className="col-span-full py-20 text-center text-[#888780]">No products found in this category.</div>
          )}
        </div>
      </div>
    </div>
  );
}
