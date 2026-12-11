"use client";

import Link from "next/link";
import { GarmentPreview } from "@/components/Garment";
import { printLabel } from "@/components/PrintSummary";
import { formatPrice, shippingFor } from "@/lib/money";
import { useHydrated, useShop } from "@/store/cart";

export default function CartPage() {
  const hydrated = useHydrated();
  const { items, setQty, remove, toggleWish } = useShop();
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const shipping = shippingFor(subtotal);
  if (!hydrated) return <div className="min-h-[60vh]" />;

  return (
    <section className="mx-auto max-w-[1320px] px-4 pb-28 pt-8 sm:px-10">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Your bag</h1>
      {items.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-10 text-center">
          <p className="text-lg">Your bag is empty.</p>
          <div className="mt-5 flex justify-center gap-3"><Link href="/shop" className="btn">Shop the drop</Link><Link href="/studio" className="btn-glass">Design your own</Link></div>
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap items-start gap-6">
          <ul className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
            {items.map((i) => (
              <li key={i.key} className="glass flex flex-wrap gap-4 rounded-3xl p-3.5 sm:gap-5">
                <div className="flex flex-none gap-2">
                  <Link href={`/product/${i.slug}`} className="flex w-[110px] items-center justify-center rounded-2xl bg-gradient-to-br from-white/15 to-white/[.03] p-2 sm:w-[130px]">
                    <GarmentPreview fit={i.fit} colorHex={i.colorHex} print={i.front ?? null} className="w-full" label={`${i.name}, front`} />
                  </Link>
                  {i.back && (
                    <div className="flex w-[80px] items-center justify-center rounded-2xl bg-white/5 p-1.5"><GarmentPreview fit={i.fit} colorHex={i.colorHex} print={i.back} className="w-full" label="back" /></div>
                  )}
                </div>
                <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-1">
                  <div className="flex justify-between gap-3 text-[17px] font-bold"><Link href={`/product/${i.slug}`}>{i.name}</Link><span>{formatPrice(i.unitPrice * i.qty)}</span></div>
                  <p className="text-sm text-muted">{i.colorName} · Size {i.size}</p>
                  {i.front && <p className="text-xs"><span className="rounded-full bg-gradient-to-r from-pink-300 to-violet-300 px-2 py-0.5 font-bold text-ink">Front</span> {printLabel(i.front)}</p>}
                  {i.back && <p className="text-xs"><span className="rounded-full bg-gradient-to-r from-pink-300 to-violet-300 px-2 py-0.5 font-bold text-ink">Back</span> {printLabel(i.back)}</p>}
                  <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
                    <div className="glass flex items-center rounded-xl">
                      <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Decrease quantity" className="h-11 w-11 text-lg">−</button>
                      <span className="w-7 text-center font-bold" aria-live="polite">{i.qty}</span>
                      <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="Increase quantity" className="h-11 w-11 text-lg">+</button>
                    </div>
                    {!i.front && !i.back && (
                      <button onClick={() => { toggleWish({ productId: i.productId, slug: i.slug, name: i.name, fit: i.fit, price: i.unitPrice, colorHex: i.colorHex, image: i.image }); remove(i.key); }} className="h-11 text-sm text-white/80 underline">Move to wishlist</button>
                    )}
                    <button onClick={() => remove(i.key)} className="h-11 text-sm text-white/80 underline">Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="glass min-w-0 flex-[1_1_340px] rounded-[28px] p-6 lg:sticky lg:top-28">
            <h2 className="font-display text-2xl font-bold">Price details</h2>
            <div className="mt-4 space-y-2 text-[15px]">
              <div className="flex justify-between"><span className="text-muted">Bag total</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{shipping ? formatPrice(shipping) : "Free"}</span></div>
            </div>
            <div className="mt-5 flex justify-between border-t border-white/15 pt-4 text-lg font-bold"><span>Total</span><span>{formatPrice(subtotal + shipping)}</span></div>
            <Link href="/checkout" className="btn mt-5 w-full">Place order →</Link>
            <p className="mt-3 text-xs text-subtle">Final prices are confirmed at checkout.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
