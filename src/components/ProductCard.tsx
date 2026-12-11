import Link from "next/link";
import type { Product } from "@/db/schema";
import { FIT_LABEL } from "@/lib/garments";
import { formatPrice } from "@/lib/money";
import { Garment } from "./Garment";
import { WishButton } from "./WishButton";

const NEW_DAYS = 30;

export function ProductCard({ product, colorIndex = 0 }: { product: Product; colorIndex?: number }) {
  const color = product.colors[colorIndex % Math.max(1, product.colors.length)]?.hex ?? "#FFFFFF";
  const image = product.images[0];
  const off =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;
  const isNew = Date.now() - new Date(product.createdAt).getTime() < NEW_DAYS * 864e5;
  return (
    <article className="group relative">
      <Link href={`/product/${product.slug}`} className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-white/[.14] to-white/[.03] ring-1 ring-white/10">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        ) : (
          <Garment fit={product.fit} color={color} label={product.name} className="w-[74%] transition duration-500 group-hover:-translate-y-1.5 group-hover:rotate-[-2deg]" />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
          {isNew && <span className="rounded-md bg-paper px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink">New</span>}
          {product.customizable && <span className="rounded-md bg-gradient-to-r from-pink-300 to-violet-300 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink">Customize</span>}
        </div>
        <span className="absolute inset-x-2.5 bottom-2.5 hidden h-10 items-center justify-center rounded-xl bg-paper text-[12px] font-bold uppercase tracking-wider text-ink group-hover:flex">
          {product.customizable ? "Design it" : "View"}
        </span>
      </Link>
      <WishButton
        className="absolute right-2 top-2 !h-10 !w-10"
        item={{ productId: product.id, slug: product.slug, name: product.name, fit: product.fit, price: product.price, colorHex: color, image }}
      />
      <div className="px-0.5 pt-3">
        <Link href={`/product/${product.slug}`} className="line-clamp-1 text-[13px] font-bold uppercase tracking-wide">{product.name}</Link>
        <p className="mt-0.5 text-xs text-subtle">{product.section === "men" ? "Men" : "Women"} · {FIT_LABEL[product.fit]}</p>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-sm">
          <span className="font-bold">{formatPrice(product.price)}</span>
          {off > 0 && (
            <>
              <span className="text-xs text-subtle line-through">{formatPrice(product.compareAtPrice!)}</span>
              <span className="text-xs font-bold text-pink">{off}% OFF</span>
            </>
          )}
        </div>
        <div className="mt-2 flex gap-1.5">
          {product.colors.map((c) => (
            <span key={c.name} title={c.name} className="h-3 w-3 rounded-full border border-white/40" style={{ background: c.hex }} />
          ))}
        </div>
      </div>
    </article>
  );
}
