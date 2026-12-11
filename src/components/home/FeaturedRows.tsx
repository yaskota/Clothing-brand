"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GarmentPreview } from "../Garment";
import { FIT_LABEL, type Fit, type Placement } from "@/lib/garments";
import { formatPrice } from "@/lib/money";

export type FeaturedItem = {
  slug: string;
  name: string;
  description: string;
  section: "men" | "women";
  fit: Fit;
  fabric: string;
  price: number;
  colors: { name: string; hex: string }[];
  image?: string;
  colorHex?: string;
  design?: { name: string; imageUrl: string; placement: Placement };
};

const GLOWS = ["#38BDF8", "#F472B6", "#8B5CF6", "#38BDF8"];

export function FeaturedRows({ items }: { items: FeaturedItem[] }) {
  return (
    <div>
      {items.map((p, i) => {
        const reverse = i % 2 === 1;
        return (
          <div key={p.slug} className={`flex flex-wrap items-center gap-10 py-10 md:gap-14 md:py-14 ${reverse ? "md:flex-row-reverse" : ""}`}>
            <motion.div
              initial={{ opacity: 0, x: reverse ? 80 : -80, rotateY: reverse ? -12 : 12 }}
              whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
              className="glass relative flex h-[420px] min-w-0 flex-[1_1_440px] items-center justify-center overflow-hidden rounded-[36px] sm:h-[540px]"
            >
              <div className="absolute aspect-square w-[70%] rounded-full opacity-50 blur-[70px]" style={{ background: GLOWS[i % 4] }} />
              <span className="absolute left-7 top-5 font-display text-[96px] font-bold leading-none text-white/[.08] sm:text-[120px]">0{i + 1}</span>
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt={p.name} className="floaty relative h-[82%] w-auto rounded-3xl object-cover" />
              ) : (
                <div className="floaty relative w-[62%]" style={{ animationDelay: `${-i * 1.5}s` }}>
                  <div className="p3d">
                    <div className="swing" style={{ animationDelay: `${-i * 2}s` }}>
                      <GarmentPreview fit={p.fit} colorHex={p.colorHex ?? p.colors[0]?.hex ?? "#fff"} label={p.name} print={p.design ? { ...p.design, designName: p.design.name } : null} />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="min-w-0 flex-[1_1_380px]"
            >
              <p className="text-[13px] uppercase tracking-[.14em] text-muted">{p.section === "men" ? "Men" : "Women"} · {FIT_LABEL[p.fit]}</p>
              <h3 className="mt-3 font-display text-[40px] font-bold leading-none tracking-[-0.03em] sm:text-[52px]">{p.name}</h3>
              <p className="mt-4 max-w-[460px] text-[17px] leading-relaxed text-muted">{p.description}</p>
              <dl className="mt-6 grid max-w-[460px] grid-cols-2 gap-2.5 text-[13px]">
                {[
                  ["Fabric", p.fabric],
                  ["Fit", FIT_LABEL[p.fit]],
                  ["Print", "Front + back"],
                  ["Price", formatPrice(p.price)],
                ].map(([k, v]) => (
                  <div key={k} className="glass rounded-2xl px-3.5 py-3">
                    <dt className="text-subtle">{k}</dt>
                    <dd className="font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex items-center gap-2.5">
                {p.colors.map((c) => (
                  <span key={c.name} title={c.name} className="h-7 w-7 rounded-full border border-white/40" style={{ background: c.hex }} />
                ))}
                <span className="ml-1.5 text-[13px] text-subtle">{p.colors.map((c) => c.name).join(" · ")}</span>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/product/${p.slug}`} className="btn">Customize this</Link>
                <Link href={`/product/${p.slug}`} className="btn-glass">View details</Link>
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
