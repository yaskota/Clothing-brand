"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useShop, useHydrated } from "@/store/cart";
import { BagIcon, HeartIcon, UserIcon } from "./Icons";
import { Logo } from "./Logo";

type User = { name: string; role: "customer" | "admin" } | null;

const MENU: { title: string; links: [string, string][] }[] = [
  { title: "Men", links: [["/shop?section=men", "All men"], ["/shop?section=men&fit=oversized", "Oversized tees"], ["/shop?section=men&fit=classic", "Classic tees"]] },
  { title: "Women", links: [["/shop?section=women", "All women"], ["/shop?section=women&fit=crop", "Crop tees"], ["/shop?section=women&fit=baby", "Baby tees"], ["/shop?section=women&fit=oversized", "Oversized tees"]] },
  { title: "More", links: [["/shop", "New arrivals"], ["/studio", "Design Studio"], ["/wishlist", "Wishlist"], ["/account", "Track orders"]] },
];

export function Header({ user }: { user: User }) {
  const hydrated = useHydrated();
  const count = useShop((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const wish = useShop((s) => s.wishlist.length);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="sticky top-0 z-40 border-b border-white/10 bg-[rgba(10,10,18,.78)] backdrop-blur-xl">
        <header className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 sm:h-[72px] sm:px-8">
          <div className="flex items-center gap-1">
            <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10">
              <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h10" /></svg>
            </button>
            <nav className="hidden items-center gap-6 pl-3 text-[12px] font-bold uppercase tracking-[.14em] text-white/85 lg:flex">
              <Link href="/shop?section=men" className="hover:text-white">Men</Link>
              <Link href="/shop?section=women" className="hover:text-white">Women</Link>
              <Link href="/shop" className="hover:text-white">New in</Link>
              <Link href="/studio" className="text-pink">Studio</Link>
            </nav>
          </div>
          <Logo className="!text-[28px] sm:!text-[32px]" />
          <div className="flex items-center justify-end gap-0.5">
            {user?.role === "admin" && <Link href="/admin" className="mr-2 hidden text-[12px] font-bold uppercase tracking-[.14em] text-pink md:block">Admin</Link>}
            <Link href={user ? "/account" : "/login"} aria-label={user ? "Your account" : "Log in"} className="hidden h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10 md:flex">
              <UserIcon className="h-5 w-5" />
            </Link>
            <Link href="/wishlist" aria-label={`Wishlist, ${hydrated ? wish : 0} items`} className="relative flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10">
              <HeartIcon className="h-5 w-5" />
              {hydrated && wish > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-pink-400" />}
            </Link>
            <Link href="/cart" aria-label={`Bag, ${hydrated ? count : 0} items`} className="relative flex h-11 w-11 items-center justify-center rounded-xl hover:bg-white/10">
              <BagIcon className="h-5 w-5" />
              {hydrated && count > 0 && <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-paper px-1 text-[10px] font-bold text-ink">{count}</span>}
            </Link>
          </div>
        </header>
      </div>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
          <aside className="slide-in absolute inset-y-0 left-0 flex w-[min(88vw,380px)] flex-col overflow-y-auto border-r border-white/10 bg-[#11111b] p-6">
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl hover:bg-white/10">✕</button>
            </div>
            {MENU.map((g) => (
              <div key={g.title} className="mt-8">
                <p className="text-[11px] font-bold uppercase tracking-[.18em] text-subtle">{g.title}</p>
                <ul className="mt-2">
                  {g.links.map(([href, label]) => (
                    <li key={href}><Link href={href} className="block py-2.5 font-display text-xl font-bold uppercase tracking-tight hover:text-pink">{label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="mt-auto pt-8 text-sm">
              <Link href={user ? "/account" : "/login"} className="btn-glass w-full">{user ? `Hi ${user.name.split(" ")[0]} — your orders` : "Log in / Sign up"}</Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
