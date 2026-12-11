"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";

export function ProductRail({ title, href, children, tabs }: { title: string; href?: string; children: ReactNode; tabs?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="relative mx-auto max-w-[1440px] py-10 sm:py-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 px-5 sm:px-10">
        <div className="flex flex-wrap items-end gap-5">
          <h2 className="font-display text-[clamp(28px,3.6vw,44px)] font-bold uppercase leading-none tracking-[-0.03em]">{title}</h2>
          {tabs}
        </div>
        <div className="flex items-center gap-2">
          {href && <Link href={href} className="mr-2 text-[12px] font-bold uppercase tracking-[.14em] underline underline-offset-4">View all</Link>}
          <button onClick={() => scroll(-1)} aria-label={`Scroll ${title} left`} className="glass hidden h-10 w-10 items-center justify-center rounded-full sm:flex">←</button>
          <button onClick={() => scroll(1)} aria-label={`Scroll ${title} right`} className="glass hidden h-10 w-10 items-center justify-center rounded-full sm:flex">→</button>
        </div>
      </div>
      <div ref={ref} className="rail flex gap-3 overflow-x-auto scroll-px-5 px-5 sm:gap-5 sm:scroll-px-10 sm:px-10">
        {children}
      </div>
    </section>
  );
}
