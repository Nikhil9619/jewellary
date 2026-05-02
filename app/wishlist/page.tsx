"use client";
import Link from "next/link";
import { useWishlistStore } from "@/lib/wishlistStore";
import { ProductCard } from "@/components/ProductCard";
import Navbar from "@/components/Navbar";

export default function WishlistPage() {
  const items = useWishlistStore(s => s.items);

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2C2C2A]">Your Wishlist</h1>
          <p className="text-[#888780] mt-2">
            {items.length === 0 
              ? "Your wishlist is empty. Start adding some sparkles!" 
              : `You have ${items.length} items saved for later.`}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center text-4xl mb-4">
              💝
            </div>
            <h2 className="text-xl font-semibold text-[#2C2C2A] mb-2">Nothing here yet</h2>
            <p className="text-[#888780] mb-8 max-w-xs">Explore our collection and save your favorite pieces to view them later.</p>
            <Link href="/shop" className="px-8 py-3 rounded-xl bg-[#8B1D2C] text-white font-bold hover:bg-[#B8426A] transition-colors shadow-lg shadow-rose-900/20">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {items.map(item => (
              <ProductCard 
                key={item.id} 
                p={{
                  id: Number(item.id),
                  name: item.name,
                  price: item.price,
                  mrp: item.mrp,
                  images: [{ id: 0, image_url: item.image }],
                  rating: 4.8, // Fallback
                  review_count: 120, // Fallback
                  badge: "Saved"
                }} 
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
