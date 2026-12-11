import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10">
      <div className="mx-auto max-w-[1320px] px-5 pb-28 pt-14 sm:px-10 md:pb-10">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="max-w-sm">
            <p className="font-display text-3xl font-bold tracking-tight">Wear it plain. Or make it yours.</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">Heavyweight tees for him, soft crops for her, and a Studio to put your own design on the front and back.</p>
          </div>
          <div className="flex flex-wrap gap-16 text-sm leading-9 text-white/85">
            <div>
              <p className="text-xs uppercase tracking-widest text-subtle">Shop</p>
              <Link href="/shop?section=men" className="block">Men</Link>
              <Link href="/shop?section=women" className="block">Women</Link>
              <Link href="/studio" className="block">Design Studio</Link>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-subtle">You</p>
              <Link href="/account" className="block">Orders</Link>
              <Link href="/wishlist" className="block">Wishlist</Link>
              <Link href="/cart" className="block">Bag</Link>
            </div>
          </div>
        </div>
        <p className="mt-14 bg-gradient-to-b from-white/15 to-white/[.02] bg-clip-text font-display text-[clamp(72px,17vw,240px)] font-bold leading-[.85] tracking-[-0.05em] text-transparent">just a.</p>
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-xs text-subtle">
          <span>© {new Date().getFullYear()} Just a</span>
          <span>Payments secured by Razorpay</span>
        </div>
      </div>
    </footer>
  );
}
