import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Blobs } from "@/components/Blobs";
import { Studio } from "@/components/studio/Studio";
import { getDesigns, getProduct } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  return p ? { title: p.name, description: p.description } : { title: "Not found" };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const [product, designs] = await Promise.all([getProduct(slug), getDesigns()]);
  if (!product) notFound();
  return (
    <div className="relative">
      <Blobs items={[{ className: "-left-32 top-32 h-[640px] w-[640px]", color: product.section === "men" ? "#38BDF8" : "#F472B6", opacity: 0.4 }, { className: "-right-36 top-[480px] h-[520px] w-[520px]", color: "#8B5CF6", opacity: 0.35 }]} />
      <section className="relative mx-auto max-w-[1320px] px-4 pb-24 pt-6 sm:px-10">
        <p className="mb-5 text-[13px] text-subtle"><Link href="/">Home</Link> / <Link href={`/shop?section=${product.section}`}>{product.section === "men" ? "Men" : "Women"}</Link> / {product.name}</p>
        <Studio
          startCustomizing={sp.customize === "1" || product.images.length === 0}
          product={{
            id: product.id, slug: product.slug, name: product.name, description: product.description, section: product.section,
            fit: product.fit, fabric: product.fabric, price: product.price, compareAtPrice: product.compareAtPrice,
            colors: product.colors, sizes: product.sizes, images: product.images, customizable: product.customizable,
          }}
          designs={designs.map((d) => ({ id: d.id, name: d.name, imageUrl: d.imageUrl, placements: d.placements, price: d.price }))}
        />
      </section>
    </div>
  );
}
