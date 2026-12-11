import { PLACEMENTS } from "@/lib/garments";
import type { ClientPrint } from "@/store/cart";

export function printLabel(p?: ClientPrint | null) {
  if (!p) return null;
  return [p.designName, p.text && `“${p.text}”`].filter(Boolean).join(" + ") + ` · ${PLACEMENTS[p.placement].label}`;
}
