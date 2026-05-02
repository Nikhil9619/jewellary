import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  mrp: number;
  image: string;
}

interface WishlistStore {
  items: WishlistItem[];
  toggleItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  isInWishlist: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],
      
      toggleItem: (item) => {
        const items = get().items;
        const exists = items.find(i => i.id === item.id);
        if (exists) {
          set({ items: items.filter(i => i.id !== item.id) });
        } else {
          set({ items: [...items, item] });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter(i => i.id !== id) });
      },

      isInWishlist: (id) => {
        return get().items.some(i => i.id === id);
      }
    }),
    { name: "kanchan-wishlist" }
  )
);
