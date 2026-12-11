import type { Metadata } from "next";
import Link from "next/link";
import { Blobs } from "@/components/Blobs";
import { Garment } from "@/components/Garment";
import { FIT_LABEL } from "@/lib/garments";
import { formatPrice } from "@/lib/money";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Design Studio" };

export default async function StudioPage() {
  const items = (await getProducts()).filter((p) => p.customizable);
  return (
    <div className="relative">
      <Blobs items={[{ className: "-left-40 top-10 h-[600px] w-[600px]", color: "#F472B6", opacity: 0.35 }, { className: "-right-40 top-80 h-[560px] w-[560px]", color: "#8B5CF6" }]} />
      <section className="relative mx-auto max-w-[1320px] px-5 pb-24 pt-10 sm:px-10">
        <p className="text-[13px] uppercase tracking-[.14em] text-pink">Design Studio</p>
        <h1 className="mt-3 font-display text-5xl font-bold tracking-[-0.04em] sm:text-7xl">Pick a blank to start.</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">Choose a fit, then add designs to the front and back. We&apos;ll suggest the best spots, and you check everything before you order.</p>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {items.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}?customize=1`} className="glass group rounded-[24px] p-3">
              <div className="flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br from-white/15 to-white/[.03]">
                <Garment fit={p.fit} color={p.colors[0]?.hex ?? "#fff"} className="w-[70%] transition duration-500 group-hover:-translate-y-1.5 group-hover:rotate-[-3deg]" />
              </div>
              <div className="px-1.5 pt-3">
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-muted">{p.section === "men" ? "Men" : "Women"} · {FIT_LABEL[p.fit]} · from {formatPrice(p.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
