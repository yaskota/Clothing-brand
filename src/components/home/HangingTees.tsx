import { GarmentPreview } from "../Garment";
import type { Fit, Placement } from "@/lib/garments";

export type HangingTee = { fit: Fit; color: string; imageUrl: string; name: string; placement: Placement };

function Column({ tees, className, offset }: { tees: HangingTee[]; className: string; offset?: boolean }) {
  const loop = [...tees, ...tees];
  return (
    <div className="fade-mask absolute inset-y-0 w-[30%] overflow-hidden" style={offset ? { right: 0 } : { left: 0 }}>
      <div className={`flex flex-col items-center ${className}`} style={offset ? { marginTop: -120 } : undefined}>
        {loop.map((t, i) => (
          <div key={i} className="flex flex-col items-center pb-2">
            <div className="h-14 w-px bg-gradient-to-b from-transparent to-white/55" />
            <div className="h-2.5 w-3.5 rounded-t-lg border-2 border-b-0 border-white/60" />
            <div className="p3d">
              <div className="swing w-[150px]" style={{ animationDelay: `${-(i % 5) * 1.3}s` }}>
                <GarmentPreview fit={t.fit} colorHex={t.color} print={{ imageUrl: t.imageUrl, designName: t.name, placement: t.placement }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HangingTees({ left, right, center, className = "h-[520px] sm:h-[700px]" }: { left: HangingTee[]; right: HangingTee[]; center: HangingTee; className?: string }) {
  return (
    <div className={`relative ${className}`} aria-hidden>
      <Column tees={left} className="rise" />
      <Column tees={right} className="rise-slow" offset />
      <div className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2">
        <div className="floaty">
          <div className="p3d">
            <div className="swing">
              <GarmentPreview fit={center.fit} colorHex={center.color} print={{ imageUrl: center.imageUrl, designName: center.name, placement: center.placement }} />
            </div>
          </div>
        </div>
        <div className="mx-auto mt-4 h-6 w-3/5 rounded-[50%] bg-[radial-gradient(rgba(0,0,0,.6),transparent_70%)]" />
        <div className="glass absolute -left-[12%] top-[8%] hidden rounded-2xl sm:block px-3.5 py-2.5 text-xs">
          <b className="font-display text-base">250 GSM</b>
          <br />
          <span className="text-muted">heavyweight cotton</span>
        </div>
        <div className="glass absolute -right-[10%] bottom-[20%] hidden sm:flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs">
          <span className="h-2 w-2 rounded-full bg-pink-300" />
          Print front + back
        </div>
      </div>
    </div>
  );
}
