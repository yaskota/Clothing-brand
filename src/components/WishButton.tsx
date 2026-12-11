"use client";

import { useShop, useHydrated, type WishItem } from "@/store/cart";
import { HeartIcon } from "./Icons";

export function WishButton({ item, className = "" }: { item: WishItem; className?: string }) {
  const hydrated = useHydrated();
  const on = useShop((s) => s.wishlist.some((w) => w.productId === item.productId));
  const toggle = useShop((s) => s.toggleWish);
  const active = hydrated && on;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle(item);
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
      className={`glass flex h-11 w-11 items-center justify-center rounded-full ${active ? "text-pink-400" : "text-paper"} ${className}`}
    >
      <HeartIcon className="h-[18px] w-[18px]" filled={active} />
    </button>
  );
}
