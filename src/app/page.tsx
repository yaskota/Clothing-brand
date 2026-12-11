import Link from "next/link";
import { Garment } from "@/components/Garment";
import { Bestsellers } from "@/components/home/Bestsellers";
import { HangingTees, type HangingTee } from "@/components/home/HangingTees";
import { HeroSlider, type Slide } from "@/components/home/HeroSlider";
import { ProductRail } from "@/components/home/ProductRail";
import { StudioDemo } from "@/components/home/StudioDemo";
import { TeeStack } from "@/components/home/TeeStack";
import { ProductCard } from "@/components/ProductCard";
import type { Fit, Placement } from "@/lib/garments";
import { getBestsellers, getDesigns, getNewArrivals } from "@/lib/queries";

export const dynamic = "force-dynamic";

const FALLBACK = [
  { name: "just a dreamer", imageUrl: "/designs/just-a-dreamer.svg", placements: ["center-chest"] as Placement[] },
  { name: "not a phase", imageUrl: "/designs/not-a-phase.svg", placements: ["full-back"] as Placement[] },
];
const HANGING: [Fit, string][] = [
  ["classic", "#FFFFFF"], ["crop", "#F7B8CF"], ["oversized", "#1E2A4A"], ["baby", "#BCD7F2"], ["classic", "#121212"],
  ["crop", "#121212"], ["oversized", "#FFFFFF"], ["classic", "#1E2A4A"], ["crop", "#BCD7F2"], ["oversized", "#121212"],
];
const CATEGORIES: { label: string; sub: string; href: string; fit: Fit; color: string; glow: string }[] = [
  { label: "Oversized", sub: "Men · 250 GSM", href: "/shop?section=men&fit=oversized", fit: "oversized", color: "#1E2A4A", glow: "#38BDF8" },
  { label: "Classic tees", sub: "Men · 250 GSM", href: "/shop?section=men&fit=classic", fit: "classic", color: "#FFFFFF", glow: "#8B5CF6" },
  { label: "Crop tees", sub: "Women", href: "/shop?section=women&fit=crop", fit: "crop", color: "#F7B8CF", glow: "#F472B6" },
  { label: "Baby tees", sub: "Women", href: "/shop?section=women&fit=baby", fit: "baby", color: "#BCD7F2", glow: "#38BDF8" },
  { label: "All men", sub: "White · Black · Navy", href: "/shop?section=men", fit: "classic", color: "#121212", glow: "#8B5CF6" },
  { label: "All women", sub: "Pink · Black · Light blue", href: "/shop?section=women", fit: "crop", color: "#121212", glow: "#F472B6" },
  { label: "Oversized her", sub: "Women · boxy fit", href: "/shop?section=women&fit=oversized", fit: "oversized", color: "#BCD7F2", glow: "#8B5CF6" },
  { label: "Design your own", sub: "Front + back", href: "/studio", fit: "classic", color: "#F4F4F8", glow: "#F472B6" },
];

export default async function Home() {
  const [designs, arrivals, men, women] = await Promise.all([getDesigns(), getNewArrivals(), getBestsellers("men"), getBestsellers("women")]);
  const pool = designs.length ? designs : FALLBACK;
  const fronts = pool.filter((d) => d.placements.some((p) => p === "center-chest" || p === "full-front"));
  const frontPool = fronts.length ? fronts : pool;
  const front = (i: number) => {
    const d = frontPool[i % frontPool.length];
    return { imageUrl: d.imageUrl, designName: d.name, placement: "center-chest" as Placement };
  };
  const backDesign = pool.find((d) => d.placements[0] === "full-back") ?? pool.find((d) => d.placements.includes("full-back")) ?? pool[0];

  const hanging: HangingTee[] = HANGING.map(([fit, color], i) => ({ fit, color, ...front(i), name: front(i).designName }));

  const slides: Slide[] = [
    {
      kicker: "Drop 01 · Now live",
      title: ["Just a tee.", "Made yours."],
      text: "Heavyweight 250 GSM tees for him, soft crops for her. Wear our designs, or put your own on the front and back.",
      cta: { href: "/shop", label: "Shop the drop" },
      secondary: { href: "/studio", label: "Design your own" },
      glow: ["#8B5CF6", "#F472B6"],
      art: <HangingTees left={hanging.slice(0, 5)} right={hanging.slice(5)} center={{ fit: "oversized", color: "#FFFFFF", ...front(0), name: front(0).designName }} className="h-[300px] sm:h-[560px] lg:h-[640px]" />,
    },
    {
      kicker: "Men · 250 GSM heavyweight",
      title: ["The oversized", "edit."],
      text: "Dropped shoulders, a roomy body and thick cotton that holds its shape. In pure white, black and navy.",
      cta: { href: "/shop?section=men&fit=oversized", label: "Shop oversized" },
      secondary: { href: "/shop?section=men", label: "All men" },
      glow: ["#38BDF8", "#8B5CF6"],
      art: <TeeStack caption="White · Black · Navy" tees={[{ fit: "oversized", color: "#FFFFFF", print: front(1) }, { fit: "oversized", color: "#121212", print: front(2) }, { fit: "oversized", color: "#1E2A4A", print: front(0), label: "Navy oversized tee" }]} />,
    },
    {
      kicker: "Women · New in",
      title: ["Crops &", "baby tees."],
      text: "Soft, fitted and easy to style — in pink, black and light blue. Every piece opens in the Studio.",
      cta: { href: "/shop?section=women", label: "Shop women" },
      secondary: { href: "/studio", label: "Customize" },
      glow: ["#F472B6", "#38BDF8"],
      art: <TeeStack caption="Pink · Black · Light blue" tees={[{ fit: "baby", color: "#BCD7F2", print: front(3) }, { fit: "crop", color: "#121212", print: front(2) }, { fit: "crop", color: "#F7B8CF", print: front(1), label: "Pink crop tee" }]} />,
    },
    {
      kicker: "Design Studio",
      title: ["Print it", "your way."],
      text: "Pick a blank, drop on a design, add your own words — front and back. We suggest the best spots, you check it, then order.",
      cta: { href: "/studio", label: "Start designing" },
      secondary: { href: "#how", label: "See how it works" },
      glow: ["#F472B6", "#8B5CF6"],
      art: <TeeStack caption="Front + back" tees={[{ fit: "classic", color: "#FFFFFF", print: null }, { fit: "classic", color: "#FFFFFF", print: { imageUrl: backDesign.imageUrl, designName: backDesign.name, placement: "full-back" } }, { fit: "classic", color: "#FFFFFF", print: front(0), label: "White tee with a custom print" }]} />,
    },
  ];

  const card = (p: (typeof arrivals)[number], i: number) => (
    <div key={p.id} className="w-[46vw] flex-none sm:w-[260px] lg:w-[290px]"><ProductCard product={p} colorIndex={i} /></div>
  );

  return (
    <div className="relative">
      <h1 className="sr-only">just a — premium tees for men and women, made yours in the Design Studio</h1>
      <HeroSlider slides={slides} />

      <section className="relative mx-auto max-w-[1440px] px-5 pt-12 sm:px-10 sm:pt-16">
        <h2 className="text-center font-display text-[clamp(28px,3.6vw,44px)] font-bold uppercase tracking-[-0.03em]">Shop by category</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link key={c.label} href={c.href} className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-b from-white/[.12] to-white/[.02] p-4 ring-1 ring-white/10 sm:p-5">
              <div className="absolute left-1/2 top-[10%] aspect-square w-[80%] -translate-x-1/2 rounded-full opacity-40 blur-[50px] transition group-hover:opacity-70" style={{ background: c.glow }} />
              <Garment fit={c.fit} color={c.color} className="absolute left-1/2 top-[8%] w-[70%] -translate-x-1/2 transition duration-500 group-hover:-translate-y-2 group-hover:rotate-[-3deg]" />
              <div className="relative">
                <p className="font-display text-lg font-bold uppercase leading-tight tracking-tight sm:text-2xl">{c.label}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted sm:text-xs">{c.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {arrivals.length > 0 && (
        <ProductRail title="New arrivals" href="/shop">{arrivals.map(card)}</ProductRail>
      )}

      <section id="how" className="relative mx-auto max-w-[1440px] scroll-mt-28 px-5 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="blob left-1/4 top-10 h-[520px] w-[520px]" style={{ background: "#38BDF8", opacity: 0.22 }} />
        </div>
        <div className="relative mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[.22em] text-pink">How the Studio works</p>
            <h2 className="mt-3 font-display text-[clamp(32px,4.4vw,56px)] font-bold uppercase leading-[.95] tracking-[-0.03em]">Blank tee to yours,<br />in a minute.</h2>
          </div>
          <Link href="/studio" className="btn uppercase tracking-wider">Open the Studio</Link>
        </div>
        <div className="relative">
          <StudioDemo
            front={{ name: frontPool[0].name, imageUrl: frontPool[0].imageUrl }}
            back={{ name: backDesign.name, imageUrl: backDesign.imageUrl }}
            tray={pool.slice(0, 5).map((d) => ({ name: d.name, imageUrl: d.imageUrl }))}
          />
        </div>
      </section>

      {(men.length > 0 || women.length > 0) && (
        <Bestsellers men={men.map(card)} women={women.map(card)} />
      )}

      <section className="relative mx-auto max-w-[1440px] px-5 pb-16 pt-6 sm:px-10">
        <div className="grid gap-px overflow-hidden rounded-2xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["250 GSM cotton", "Thick, soft fabric that keeps its shape wash after wash."],
            ["Printed to order", "Custom pieces are made only after you check and pay."],
            ["Secure payments", "UPI, cards, net banking and wallets via Razorpay."],
            ["Track your order", "Follow every order from printing to your door."],
          ].map(([t, d], i) => (
            <div key={t} className="bg-ink p-6">
              <p className="font-display text-sm font-bold uppercase tracking-wider">{t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              {i === 3 && <Link href="/account" className="mt-3 inline-block text-[12px] font-bold uppercase tracking-[.14em] underline underline-offset-4">Track now</Link>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
