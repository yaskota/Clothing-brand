import { GARMENTS, isDark, placementBox, type Fit, type Placement } from "@/lib/garments";
import type { ClientPrint } from "@/store/cart";

/** Shared SVG gradients — rendered once in the root layout. */
export function GarmentDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="ja-shade-h" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".32" />
          <stop offset=".33" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".55" stopColor="#fff" stopOpacity=".04" />
          <stop offset="1" stopColor="#000" stopOpacity=".36" />
        </linearGradient>
        <linearGradient id="ja-shade-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".14" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Garment({ fit, color, label, className, shadow = true }: { fit: Fit; color: string; label?: string; className?: string; shadow?: boolean }) {
  const g = GARMENTS[fit];
  return (
    <svg
      viewBox="0 0 300 310"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={shadow ? { filter: "drop-shadow(0 28px 30px rgba(0,0,0,.45))" } : undefined}
    >
      <path d={g.path} fill={color} />
      <path d={g.path} fill="url(#ja-shade-h)" />
      <path d={g.path} fill="url(#ja-shade-v)" />
      <path d={g.neck} fill="none" stroke="rgba(0,0,0,.22)" strokeWidth={6} />
      {isDark(color) && <path d={g.path} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2} />}
    </svg>
  );
}

type PreviewProps = {
  fit: Fit;
  colorHex: string;
  print?: ClientPrint | null;
  className?: string;
  label?: string;
  /** dashed suggestion boxes; first one is marked "Best" */
  suggestions?: Placement[];
  suggestionLabels?: Partial<Record<Placement, string>>;
  onPickPlacement?: (p: Placement) => void;
  activePlacement?: Placement | null;
};

/** A garment with its print drawn in the right spot. */
export function GarmentPreview({ fit, colorHex, print, className, label, suggestions, suggestionLabels, onPickPlacement, activePlacement }: PreviewProps) {
  const ink = isDark(colorHex) ? "#F4F4F8" : "#0A0A12";
  const box = print ? placementBox(fit, print.placement) : null;
  return (
    <div className={`relative ${className ?? ""}`} style={{ containerType: "inline-size" }}>
      <Garment fit={fit} color={colorHex} label={label} className="block w-full" />
      {suggestions?.map((p, i) => {
        const b = placementBox(fit, p);
        const active = activePlacement === p;
        return (
          <button
            key={p}
            type="button"
            onClick={() => onPickPlacement?.(p)}
            disabled={!onPickPlacement}
            aria-label={`Place design at ${suggestionLabels?.[p] ?? p}`}
            className={`pop absolute rounded-md border-2 border-dashed transition ${active ? "border-pink bg-pink/15" : "border-violet-400 bg-violet-500/10 hover:bg-violet-500/20"}`}
            style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%`, animationDelay: `${i * 0.08}s` }}
          >
            <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-violet-500 px-2 py-0.5 text-[10px] font-bold text-white">
              {suggestionLabels?.[p]}
              {i === 0 ? " · Best" : ""}
            </span>
          </button>
        );
      })}
      {print && box && (
        <div
          className="pointer-events-none absolute flex flex-col items-center justify-center gap-1 overflow-hidden"
          style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
        >
          {print.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={print.imageUrl} alt={print.designName ?? "Design"} className="max-h-full min-h-0 w-full flex-1 object-contain" />
          )}
          {print.text && (
            <span
              className="max-w-full truncate text-center font-display font-bold uppercase tracking-wider"
              style={{ color: ink, fontSize: print.imageUrl ? "clamp(6px, 2.6cqw, 14px)" : "clamp(8px, 4.2cqw, 30px)" }}
            >
              {print.text}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
