"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GridIcon, HeartIcon, HomeIcon, SparkIcon, UserIcon } from "./Icons";

export function MobileTabBar({ loggedIn }: { loggedIn: boolean }) {
  const path = usePathname();
  if (path.startsWith("/admin") || path.startsWith("/checkout")) return null;
  const tab = (href: string, label: string, Icon: typeof HomeIcon, match: (p: string) => boolean) => {
    const active = match(path);
    return (
      <Link href={href} className={`flex min-w-14 flex-col items-center gap-0.5 text-[10px] ${active ? "font-bold text-pink" : "text-muted"}`}>
        <Icon className="h-[22px] w-[22px]" />
        {label}
      </Link>
    );
  };
  return (
    <nav aria-label="Main" className="glass fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around rounded-[20px] !bg-[rgba(20,20,32,.75)] md:hidden">
      {tab("/", "Home", HomeIcon, (p) => p === "/")}
      {tab("/shop", "Shop", GridIcon, (p) => p.startsWith("/shop") || p.startsWith("/product"))}
      <Link href="/studio" aria-label="Design Studio" className="-mt-7 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-pink-300 to-violet-300 text-ink shadow-[0_10px_24px_rgba(244,114,182,.4)]">
        <SparkIcon className="h-[22px] w-[22px]" />
      </Link>
      {tab("/wishlist", "Wishlist", HeartIcon, (p) => p.startsWith("/wishlist"))}
      {tab(loggedIn ? "/account" : "/login", loggedIn ? "Profile" : "Log in", UserIcon, (p) => p.startsWith("/account") || p.startsWith("/login"))}
    </nav>
  );
}
