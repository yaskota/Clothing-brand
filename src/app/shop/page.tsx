import type { Metadata } from "next";
import Link from "next/link";
import { Blobs } from "@/components/Blobs";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop" };

type SP = Promise<Record<string, string | string[] | undefined>>;

const SECTIONS = [["", "All"], ["men", "Men"], ["women", "Women"]];
const FITS = [["", "All fits"], ["classic", "Classic"], ["oversized", "Oversized"], ["crop", "Crop"], ["baby", "Baby tee"]];
const SORTS = [["", "Newest"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"]];

export default async function ShopPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const f = { section: one("section"), fit: one("fit"), sort: one("sort") };
  const items = await getProducts(f);
  const href = (patch: Partial<typeof f>) => {
    const q = new URLSearchParams(Object.entries({ ...f, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/shop${q.size ? `?${q}` : ""}`;
  };
  const title = f.section === "men" ? "Men" : f.section === "women" ? "Women" : "Shop all";

  const chip = (active: boolean, to: string, label: string) => (
    <Link key={label} href={to} aria-current={active ? "page" : undefined} className={`flex h-11 items-center rounded-full border px-5 text-sm font-semibold ${active ? "border-paper bg-paper text-ink" : "border-white/15 bg-white/[.06] hover:bg-white/10"}`}>
      {label}
    </Link>
  );

  return (
    <div className="relative">
      <Blobs items={[{ className: "-left-48 top-20 h-[600px] w-[600px]", color: "#8B5CF6" }, { className: "-right-40 top-[700px] h-[560px] w-[560px]", color: "#F472B6", opacity: 0.3 }]} />
      <section className="relative mx-auto max-w-[1320px] px-5 pb-24 pt-10 sm:px-10">
        <p className="text-[13px] text-subtle"><Link href="/">Home</Link> / Shop</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-5xl font-bold tracking-[-0.04em] sm:text-7xl">{title}</h1>
          <span className="text-sm text-muted">{items.length} pieces</span>
        </div>
        <div className="mt-7 flex flex-wrap gap-2.5">{SECTIONS.map(([v, l]) => chip(f.section === v, href({ section: v }), l))}</div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {FITS.map(([v, l]) => (
              <Link key={l} href={href({ fit: v })} className={`h-9 rounded-full px-3.5 text-[13px] font-semibold leading-9 ${f.fit === v ? "bg-white/20" : "text-muted hover:text-white"}`}>{l}</Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 text-[13px]">
            {SORTS.map(([v, l]) => (
              <Link key={l} href={href({ sort: v })} className={`h-9 rounded-full px-3.5 leading-9 ${f.sort === v ? "bg-white/20 font-semibold" : "text-muted hover:text-white"}`}>{l}</Link>
            ))}
          </div>
        </div>
        {items.length ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="glass mt-8 rounded-3xl p-10 text-center text-muted">Nothing here yet. <Link href="/shop" className="font-semibold text-white underline">See everything</Link></div>
        )}
      </section>
    </div>
  );
}
