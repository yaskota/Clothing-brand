"use client";

import Link from "next/link";
import { Garment } from "@/components/Garment";
import { formatPrice } from "@/lib/money";
import { useHydrated, useShop } from "@/store/cart";

export default function WishlistPage() {
  const hydrated = useHydrated();
  const { wishlist, removeWish } = useShop();
  if (!hydrated) return <div className="min-h-[60vh]" />;
  return (
    <section className="mx-auto max-w-[1320px] px-4 pb-28 pt-8 sm:px-10">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Wishlist</h1>
      {wishlist.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-10 text-center"><p>Nothing saved yet. Tap the heart on any piece to save it here.</p><Link href="/shop" className="btn mt-5">Browse the shop</Link></div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {wishlist.map((w) => (
            <article key={w.productId} className="glass rounded-[22px] p-2.5">
              <Link href={`/product/${w.slug}`} className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-white/15 to-white/[.03]">
                {w.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={w.image} alt={w.name} className="h-full w-full object-cover" />
                ) : (
                  <Garment fit={w.fit} color={w.colorHex} className="w-[70%]" label={w.name} />
                )}
              </Link>
              <div className="px-1.5 pb-1 pt-3">
                <div className="flex justify-between gap-2 text-[15px] font-semibold"><span>{w.name}</span><span>{formatPrice(w.price)}</span></div>
                <div className="mt-3 flex gap-2">
                  <Link href={`/product/${w.slug}`} className="btn !h-11 flex-1 !px-3 text-sm">Choose size</Link>
                  <button onClick={() => removeWish(w.productId)} className="btn-glass !h-11 !px-3 text-sm" aria-label={`Remove ${w.name}`}>✕</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
