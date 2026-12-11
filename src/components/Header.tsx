"use client";

import Link from "next/link";
import { useShop, useHydrated } from "@/store/cart";
import { BagIcon, HeartIcon, UserIcon } from "./Icons";
import { Logo } from "./Logo";

type User = { name: string; role: "customer" | "admin" } | null;

export function Header({ user }: { user: User }) {
  const hydrated = useHydrated();
  const count = useShop((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const wish = useShop((s) => s.wishlist.length);
  return (
    <div className="sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-10">
      <header className="glass mx-auto !bg-[rgba(16,16,26,.72)] flex h-16 max-w-[1320px] items-center justify-between gap-4 rounded-2xl pl-5 pr-2 sm:h-[68px]">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-medium text-white/85 md:flex">
          <Link href="/shop?section=men" className="hover:text-white">Men</Link>
          <Link href="/shop?section=women" className="hover:text-white">Women</Link>
          <Link href="/shop" className="hover:text-white">Shop all</Link>
          <Link href="/studio" className="font-bold text-white">Design Studio</Link>
          {user?.role === "admin" && <Link href="/admin" className="text-pink">Admin</Link>}
        </nav>
        <div className="flex items-center gap-1">
          <Link href={user ? "/account" : "/login"} aria-label={user ? "Your account" : "Log in"} className="hidden h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10 md:flex">
            <UserIcon className="h-5 w-5" />
          </Link>
          <Link href="/wishlist" aria-label={`Wishlist, ${hydrated ? wish : 0} items`} className="relative flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10">
            <HeartIcon className="h-5 w-5" />
            {hydrated && wish > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-pink-400" />}
          </Link>
          <Link href="/cart" aria-label={`Bag, ${hydrated ? count : 0} items`} className="flex h-11 items-center gap-2 rounded-xl bg-paper px-4 text-sm font-bold text-ink">
            <BagIcon className="h-[18px] w-[18px]" />
            <span className="hidden sm:inline">Bag ·</span> {hydrated ? count : 0}
          </Link>
        </div>
      </header>
    </div>
  );
}
