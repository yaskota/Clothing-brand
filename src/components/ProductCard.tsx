import Link from "next/link";
import type { Product } from "@/db/schema";
import { FIT_LABEL } from "@/lib/garments";
import { formatPrice } from "@/lib/money";
import { Garment } from "./Garment";
import { WishButton } from "./WishButton";

export function ProductCard({ product }: { product: Product }) {
  const color = product.colors[0]?.hex ?? "#FFFFFF";
  const image = product.images[0];
  return (
    <article className="glass group relative rounded-[22px] p-2.5">
      <Link href={`/product/${product.slug}`} className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-white/15 to-white/[.03]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <Garment fit={product.fit} color={color} label={product.name} className="w-[72%] transition duration-500 group-hover:-translate-y-1 group-hover:rotate-[-2deg]" />
        )}
        <span className="glass absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold">
          {product.section === "men" ? "Men" : "Women"} · {FIT_LABEL[product.fit]}
        </span>
        {product.customizable && (
          <span className="absolute inset-x-2.5 bottom-2.5 hidden h-11 items-center justify-center rounded-xl bg-paper text-[13px] font-bold text-ink group-hover:flex">Customize</span>
        )}
      </Link>
      <WishButton
        className="absolute right-4 top-4"
        item={{ productId: product.id, slug: product.slug, name: product.name, fit: product.fit, price: product.price, colorHex: color, image }}
      />
      <div className="px-1.5 pb-1 pt-3">
        <div className="flex justify-between gap-3 text-[15px] font-semibold">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
          <span>{formatPrice(product.price)}</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          {product.colors.map((c) => (
            <span key={c.name} title={c.name} className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ background: c.hex }} />
          ))}
          <span className="ml-1 text-xs text-subtle">{product.fabric}</span>
        </div>
      </div>
    </article>
  );
}
