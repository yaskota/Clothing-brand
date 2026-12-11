"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { PauseIcon, PlayIcon } from "../Icons";

export type Slide = {
  kicker: string;
  title: [string, string];
  text: string;
  cta: { href: string; label: string };
  secondary?: { href: string; label: string };
  glow: [string, string];
  art: ReactNode;
};

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  return (
    <section aria-roledescription="carousel" aria-label="Featured" className="relative overflow-hidden border-b border-white/10">
      {slides.map((s, n) => (
        <div
          key={n}
          aria-hidden={n !== i}
          className={`transition-opacity duration-700 ${n === i ? "relative opacity-100" : "pointer-events-none absolute inset-0 opacity-0"}`}
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="blob -left-40 top-0 h-[620px] w-[620px]" style={{ background: s.glow[0], opacity: 0.45 }} />
            <div className="blob -right-32 bottom-0 h-[560px] w-[560px]" style={{ background: s.glow[1], opacity: 0.35 }} />
          </div>
          <div className="relative mx-auto flex min-h-[calc(100svh-104px)] max-w-[1440px] flex-col-reverse items-center gap-2 px-5 pb-40 pt-4 sm:px-10 md:min-h-[640px] md:flex-row md:gap-8 md:pb-16 lg:min-h-[700px]">
            <div key={i} className="slide-in relative z-10 w-full md:w-[48%]">
              <p className="text-[12px] font-bold uppercase tracking-[.22em] text-pink">{s.kicker}</p>
              <h2 className="mt-4 font-display text-[clamp(48px,7.6vw,118px)] font-bold uppercase leading-[.88] tracking-[-0.045em]">
                {s.title[0]}
                <br />
                <span className="text-gradient">{s.title[1]}</span>
              </h2>
              <p className="mt-5 max-w-[440px] text-base leading-relaxed text-muted sm:text-lg">{s.text}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={s.cta.href} className="btn uppercase tracking-wider" tabIndex={n === i ? 0 : -1}>{s.cta.label}</Link>
                {s.secondary && <Link href={s.secondary.href} className="btn-glass uppercase tracking-wider" tabIndex={n === i ? 0 : -1}>{s.secondary.label}</Link>}
              </div>
            </div>
            <div className="relative w-full md:w-[52%]">{s.art}</div>
          </div>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-[104px] z-20 md:bottom-5 mx-auto flex max-w-[1440px] items-center gap-3 px-5 sm:px-10">
        <div className="flex gap-2">
          {slides.map((s, n) => (
            <button key={n} onClick={() => go(n)} aria-label={`Show slide ${n + 1}: ${s.title.join(" ")}`} aria-current={n === i} className="flex h-8 items-center">
              <span className={`block h-1 rounded-full transition-all duration-500 ${n === i ? "w-10 bg-paper" : "w-5 bg-white/30 hover:bg-white/50"}`} />
            </button>
          ))}
        </div>
        <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="glass ml-1 flex h-9 w-9 items-center justify-center rounded-full">
          {paused ? <PlayIcon className="h-3.5 w-3.5" /> : <PauseIcon className="h-3.5 w-3.5" />}
        </button>
        <div className="ml-auto hidden gap-2 sm:flex">
          <button onClick={() => go(i - 1)} aria-label="Previous slide" className="glass flex h-11 w-11 items-center justify-center rounded-full text-lg">←</button>
          <button onClick={() => go(i + 1)} aria-label="Next slide" className="glass flex h-11 w-11 items-center justify-center rounded-full text-lg">→</button>
        </div>
      </div>
    </section>
  );
}
