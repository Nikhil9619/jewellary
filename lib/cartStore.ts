import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  mrp: number;
  emoji: string;
  bg: string;
  variant: string;
  qty: number;
}

interface CartStore {
  items: CartItem[];
  coupon: { code: string; discount: number } | null;
  addItem: (item: Omit<CartItem, "qty">) => void;
  removeItem: (id: string, variant: string) => void;
  updateQty: (id: string, variant: string, qty: number) => void;
  applyCoupon: (code: string, discount: number) => void;
  removeCoupon: () => void;
  clearCart: () => void;
}

const key = (id: string, variant: string) => `${id}__${variant}`;

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [
        // Seeded demo items so cart isn't empty on first visit
        { id: "1", name: "Kundan Temple Drop Earrings", price: 399, mrp: 799, emoji: "💎", bg: "bg-amber-50", variant: "Medium", qty: 1 },
        { id: "3", name: "Temple Jhumka Set",            price: 299, mrp: 599, emoji: "💍", bg: "bg-purple-50", variant: "Standard", qty: 2 },
      ],
      coupon: null,

      addItem: (item) =>
        set((s) => {
          const k = key(item.id, item.variant);
          const existing = s.items.find((i) => key(i.id, i.variant) === k);
          return existing
            ? { items: s.items.map((i) => (key(i.id, i.variant) === k ? { ...i, qty: i.qty + 1 } : i)) }
            : { items: [...s.items, { ...item, qty: 1 }] };
        }),

      removeItem: (id, variant) =>
        set((s) => ({ items: s.items.filter((i) => key(i.id, i.variant) !== key(id, variant)) })),

      updateQty: (id, variant, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => key(i.id, i.variant) !== key(id, variant))
              : s.items.map((i) => (key(i.id, i.variant) === key(id, variant) ? { ...i, qty } : i)),
        })),

      applyCoupon: (code, discount) => set({ coupon: { code, discount } }),
      removeCoupon: () => set({ coupon: null }),
      clearCart: () => set({ items: [], coupon: null }),
    }),
    { name: "jewelova-cart" }
  )
);
