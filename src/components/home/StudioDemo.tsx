"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GarmentPreview } from "../Garment";
import { CheckIcon, PauseIcon, PlayIcon } from "../Icons";
import { PLACEMENTS, type Placement } from "@/lib/garments";

type DemoDesign = { name: string; imageUrl: string };

const STEPS = [
  ["Start with a blank tee", "Pick your fit and colour — it starts plain."],
  ["See suggested spots", "We mark the best places to print."],
  ["Add a front design", "Choose from designs curated by just a."],
  ["Flip to the back", "Back spots are suggested too."],
  ["Add a back design", "Big back print, or keep it small."],
  ["Check it, then order", "Review front and back before you pay."],
] as const;

const FRONT: Placement[] = ["center-chest", "left-chest"];
const BACK: Placement[] = ["full-back", "upper-back"];
const LABELS = Object.fromEntries(Object.entries(PLACEMENTS).map(([k, v]) => [k, v.label])) as Record<Placement, string>;

export function StudioDemo({ front, back, tray }: { front: DemoDesign; back: DemoDesign; tray: DemoDesign[] }) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2600);
    return () => clearInterval(t);
  }, [paused]);

  const onBack = step === 3 || step === 4;
  const frontPrint = { imageUrl: front.imageUrl, designName: front.name, placement: "center-chest" as Placement };
  const backPrint = { imageUrl: back.imageUrl, designName: back.name, placement: "full-back" as Placement };
  const picked = step === 2 ? front.name : step === 4 ? back.name : null;

  return (
    <div className="flex flex-wrap items-stretch gap-6">
      <div className="glass relative h-[560px] min-w-0 flex-[999_1_560px] overflow-hidden rounded-[32px] sm:h-[640px]">
        <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between">
          <span className="glass rounded-full px-3.5 py-2 text-[13px] font-bold">{step === 5 ? "Review" : onBack ? "Back" : "Front"}</span>
          <span className="glass rounded-full px-3.5 py-2 text-[13px] text-muted">Step {step + 1} of 6</span>
        </div>

        {step !== 5 ? (
          <div className="absolute left-1/2 top-[42%] w-[360px] max-w-[72%] -translate-x-1/2 -translate-y-1/2">
            <div style={{ transform: `rotateY(${onBack ? 360 : 0}deg)`, transition: "transform 1s cubic-bezier(.6,0,.3,1)" }}>
              <GarmentPreview
                key={step}
                fit="classic"
                colorHex="#FFFFFF"
                label={`White classic tee — ${STEPS[step][0]}`}
                suggestions={step === 1 ? FRONT : step === 3 ? BACK : undefined}
                suggestionLabels={LABELS}
                print={step === 2 ? frontPrint : step === 4 ? backPrint : null}
              />
            </div>
            {(step === 2 || step === 4) && (
              <svg className="cursor-in absolute left-[52%] top-[38%] h-7 w-7" viewBox="0 0 24 24" aria-hidden>
                <path d="M4 3l7 18 2.5-7.5L21 11z" fill="#F4F4F8" stroke="#0A0A12" strokeWidth="1.5" />
              </svg>
            )}
          </div>
        ) : (
          <div className="pop absolute inset-x-6 bottom-32 top-20 flex flex-wrap items-center justify-center gap-6">
            <figure className="w-[180px] sm:w-[210px]">
              <GarmentPreview fit="classic" colorHex="#FFFFFF" print={frontPrint} />
              <figcaption className="mt-1 text-center text-xs text-muted">Front</figcaption>
            </figure>
            <figure className="w-[180px] sm:w-[210px]">
              <GarmentPreview fit="classic" colorHex="#FFFFFF" print={backPrint} />
              <figcaption className="mt-1 text-center text-xs text-muted">Back</figcaption>
            </figure>
            <div className="glass rounded-2xl px-5 py-4 text-sm leading-8">
              <div className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-green-300" /> Front: {front.name}</div>
              <div className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-green-300" /> Back: {back.name}</div>
              <div className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-green-300" /> White · 250 GSM · M</div>
              <div className="pulse-ring btn-gradient mt-3 !h-11 w-full text-sm">Looks good — order</div>
            </div>
          </div>
        )}

        <div className="absolute inset-x-4 bottom-4">
          {(step === 2 || step === 4) && (
            <div className="glass pop mb-3 flex justify-center gap-2 overflow-hidden rounded-2xl p-2">
              {tray.map((d) => (
                <div key={d.name} className={`flex h-14 w-16 flex-none items-center justify-center rounded-xl bg-white/90 p-1.5 ${picked === d.name ? "ring-2 ring-pink-400 ring-offset-2 ring-offset-ink" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.imageUrl} alt="" className="max-h-full max-w-full object-contain" />
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-3.5">
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play demo" : "Pause demo"} className="glass flex h-11 w-11 flex-none items-center justify-center rounded-full">
              {paused ? <PlayIcon className="h-4 w-4" /> : <PauseIcon className="h-4 w-4" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-[15px] font-semibold" aria-live="polite">{STEPS[step][0]}</p>
              <div className="h-1 rounded bg-white/15">
                <div className="h-1 rounded bg-gradient-to-r from-pink-300 to-violet-300 transition-all duration-500" style={{ width: `${((step + 1) / 6) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <ol className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex-1">
            <button
              type="button"
              onClick={() => {
                setStep(i);
                setPaused(true);
              }}
              className={`glass flex h-full w-full items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left transition ${i === step ? "!border-pink-300" : "opacity-60 hover:opacity-90"}`}
            >
              <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-[13px] font-bold ${i <= step ? "bg-gradient-to-br from-pink-300 to-violet-300 text-ink" : "bg-white/10"}`}>{i + 1}</span>
              <span>
                <span className="block text-[15px] font-bold">{title}</span>
                <span className="mt-0.5 block text-[13px] text-muted">{text}</span>
              </span>
            </button>
          </li>
        ))}
        <li>
          <Link href="/studio" className="btn w-full">Try it yourself →</Link>
        </li>
      </ol>
    </div>
  );
}
