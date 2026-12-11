import Link from "next/link";
import { Blobs } from "@/components/Blobs";
import { FeaturedRows, type FeaturedItem } from "@/components/home/FeaturedRows";
import { HangingTees, type HangingTee } from "@/components/home/HangingTees";
import { StudioDemo } from "@/components/home/StudioDemo";
import { PlayIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import type { Fit, Placement } from "@/lib/garments";
import { getDesigns, getFeatured, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

const FALLBACK = [
  { name: "just a dreamer", imageUrl: "/designs/just-a-dreamer.svg", placements: ["center-chest"] as Placement[] },
  { name: "not a phase", imageUrl: "/designs/not-a-phase.svg", placements: ["full-back"] as Placement[] },
];
const HERO_COLORS: [Fit, string][] = [
  ["classic", "#FFFFFF"], ["crop", "#F7B8CF"], ["oversized", "#1E2A4A"], ["baby", "#BCD7F2"], ["classic", "#121212"],
  ["crop", "#121212"], ["oversized", "#FFFFFF"], ["classic", "#1E2A4A"], ["crop", "#BCD7F2"], ["oversized", "#121212"],
];

export default async function Home() {
  const [designs, featured, latest] = await Promise.all([getDesigns(), getFeatured(), getProducts()]);
  const pool = designs.length ? designs : FALLBACK;
  const frontDesigns = pool.filter((d) => d.placements.some((p) => p === "center-chest" || p === "full-front"));
  const backDesign = pool.find((d) => d.placements[0] === "full-back") ?? pool.find((d) => d.placements.includes("full-back")) ?? pool[0];
  const frontDesign = frontDesigns[0] ?? pool[0];

  const tees: HangingTee[] = HERO_COLORS.map(([fit, color], i) => {
    const d = (frontDesigns.length ? frontDesigns : pool)[i % (frontDesigns.length || pool.length)];
    return { fit, color, imageUrl: d.imageUrl, name: d.name, placement: "center-chest" };
  });

  const featuredItems: FeaturedItem[] = featured.slice(0, 4).map((p, i) => {
    const d = (frontDesigns.length ? frontDesigns : pool)[i % (frontDesigns.length || pool.length)];
    return {
      slug: p.slug, name: p.name, description: p.description, section: p.section, fit: p.fit, fabric: p.fabric,
      price: p.price, colors: p.colors, image: p.images[0], colorHex: p.colors[[1, 0, 2, 0][i % 4] % p.colors.length]?.hex,
      design: { name: d.name, imageUrl: d.imageUrl, placement: "center-chest" },
    };
  });

  return (
    <div className="relative">
      <Blobs
        items={[
          { className: "-left-44 top-0 h-[640px] w-[640px]", color: "#8B5CF6", opacity: 0.45 },
          { className: "-right-36 top-40 h-[560px] w-[560px]", color: "#F472B6", opacity: 0.35 },
          { className: "left-1/4 top-[1300px] h-[560px] w-[560px]", color: "#38BDF8", opacity: 0.26 },
          { className: "-right-32 top-[2600px] h-[600px] w-[600px]", color: "#8B5CF6", opacity: 0.32 },
          { className: "-left-40 top-[3700px] h-[560px] w-[560px]", color: "#F472B6", opacity: 0.26 },
        ]}
      />

      <section className="relative mx-auto flex max-w-[1320px] flex-wrap items-center gap-10 px-5 pb-16 pt-10 sm:px-10 sm:pt-12">
        <div className="min-w-0 flex-[1_1_440px]">
          <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium">
            <span className="h-2 w-2 rounded-full bg-green-400" /> Drop 01 is live
          </span>
          <h1 className="mt-6 font-display text-[clamp(52px,7.4vw,108px)] font-bold leading-[.95] tracking-[-0.04em]">
            Just a tee.
            <br />
            <span className="text-gradient">Made yours.</span>
          </h1>
          <p className="mt-6 max-w-[470px] text-lg leading-relaxed text-muted">
            Heavyweight 250 GSM tees for him, soft crops for her — wear our designs, or put your own on the front and back.
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link href="/shop" className="btn">Shop the drop</Link>
            <a href="#how" className="btn-glass"><PlayIcon className="h-4 w-4" /> See how it works</a>
          </div>
          <dl className="mt-10 flex flex-wrap gap-7">
            {[["250 GSM", "heavyweight cotton"], ["Front + back", "print anywhere"], ["6 colours", "for him and her"]].map(([a, b]) => (
              <div key={a}>
                <dt className="font-display text-2xl font-bold">{a}</dt>
                <dd className="text-[13px] text-subtle">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="min-w-0 flex-[1_1_520px]">
          <HangingTees left={tees.slice(0, 5)} right={tees.slice(5)} center={{ fit: "oversized", color: "#FFFFFF", imageUrl: frontDesign.imageUrl, name: frontDesign.name, placement: "center-chest" }} />
        </div>
      </section>

      <section id="how" className="relative mx-auto max-w-[1320px] scroll-mt-28 px-5 pb-20 pt-6 sm:px-10">
        <div className="mb-9 text-center">
          <p className="text-[13px] uppercase tracking-[.14em] text-pink">How the Studio works</p>
          <h2 className="mt-3 font-display text-[clamp(36px,4.5vw,56px)] font-bold leading-none tracking-[-0.03em]">From blank tee to yours, in a minute.</h2>
        </div>
        <StudioDemo
          front={{ name: frontDesign.name, imageUrl: frontDesign.imageUrl }}
          back={{ name: backDesign.name, imageUrl: backDesign.imageUrl }}
          tray={pool.slice(0, 5).map((d) => ({ name: d.name, imageUrl: d.imageUrl }))}
        />
      </section>

      {featuredItems.length > 0 && (
        <section className="relative mx-auto max-w-[1320px] px-5 py-10 sm:px-10">
          <div className="text-center">
            <p className="text-[13px] uppercase tracking-[.14em] text-pink">The drop</p>
            <h2 className="mt-3 font-display text-[clamp(36px,4.5vw,56px)] font-bold leading-none tracking-[-0.03em]">Pieces worth wearing plain.</h2>
          </div>
          <FeaturedRows items={featuredItems} />
        </section>
      )}

      {latest.length > 0 && (
        <section className="relative mx-auto max-w-[1320px] px-5 py-12 sm:px-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Shop everything</h2>
            <Link href="/shop" className="text-sm font-semibold text-muted hover:text-white">View all →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {latest.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <section className="relative mx-auto max-w-[1320px] px-5 pb-20 pt-6 sm:px-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["250 GSM cotton", "Thick, soft fabric that keeps its shape wash after wash."],
            ["Printed to order", "Custom pieces are made only after you check and pay."],
            ["Secure payments", "UPI, cards, net banking and wallets via Razorpay."],
            ["Made for both", "Heavyweights for him, soft crops and baby tees for her."],
          ].map(([t, d]) => (
            <div key={t} className="glass rounded-[20px] p-5">
              <p className="font-bold">{t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
