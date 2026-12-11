"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Fit, Placement } from "@/lib/garments";

export type ClientPrint = {
  designId?: string | null;
  designName?: string | null;
  imageUrl?: string | null;
  placement: Placement;
  text?: string | null;
};

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  fit: Fit;
  colorName: string;
  colorHex: string;
  size: string;
  qty: number;
  /** display price in paise; the server re-prices at checkout */
  unitPrice: number;
  image?: string | null;
  front?: ClientPrint | null;
  back?: ClientPrint | null;
};

export type WishItem = {
  productId: string;
  slug: string;
  name: string;
  fit: Fit;
  price: number;
  colorHex: string;
  image?: string | null;
};

type State = {
  items: CartItem[];
  wishlist: WishItem[];
  add: (item: Omit<CartItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toggleWish: (item: WishItem) => void;
  removeWish: (productId: string) => void;
};

const keyOf = (i: Omit<CartItem, "key" | "qty" | "unitPrice">) =>
  JSON.stringify([i.productId, i.colorName, i.size, i.front ?? null, i.back ?? null]);

export const useShop = create<State>()(
  persist(
    (set) => ({
      items: [],
      wishlist: [],
      add: (item) =>
        set((s) => {
          const key = keyOf(item);
          const existing = s.items.find((i) => i.key === key);
          if (existing)
            return { items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.min(20, i.qty + item.qty) } : i)) };
          return { items: [...s.items, { ...item, key }] };
        }),
      setQty: (key, qty) =>
        set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(20, qty)) } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
      toggleWish: (item) =>
        set((s) =>
          s.wishlist.some((w) => w.productId === item.productId)
            ? { wishlist: s.wishlist.filter((w) => w.productId !== item.productId) }
            : { wishlist: [...s.wishlist, item] },
        ),
      removeWish: (productId) => set((s) => ({ wishlist: s.wishlist.filter((w) => w.productId !== productId) })),
    }),
    { name: "just-a-shop", version: 1 },
  ),
);

/** Avoids hydration mismatches: true only after the persisted store has loaded in the browser. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
