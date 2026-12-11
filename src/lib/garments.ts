export type Fit = "classic" | "oversized" | "crop" | "baby";
export type Side = "front" | "back";
export type Placement = "center-chest" | "left-chest" | "full-front" | "full-back" | "upper-back";

/** SVG outlines drawn on a 300 x 310 viewBox. */
export const GARMENTS: Record<Fit, { path: string; neck: string }> = {
  classic: {
    path: "M100 22 L58 36 L12 84 L46 122 L72 104 L72 300 L228 300 L228 104 L254 122 L288 84 L242 36 L200 22 C188 48 112 48 100 22 Z",
    neck: "M100 22 C112 48 188 48 200 22",
  },
  oversized: {
    path: "M92 20 L40 40 L2 112 L42 140 L62 124 L58 306 L242 306 L238 124 L258 140 L298 112 L260 40 L208 20 C194 50 106 50 92 20 Z",
    neck: "M92 20 C106 50 194 50 208 20",
  },
  crop: {
    path: "M106 30 L70 42 L34 86 L62 112 L82 100 L84 232 L216 232 L218 100 L238 112 L266 86 L230 42 L194 30 C184 54 116 54 106 30 Z",
    neck: "M106 30 C116 54 184 54 194 30",
  },
  baby: {
    path: "M110 34 L78 44 L48 84 L72 104 L88 96 L90 250 L210 250 L212 96 L228 104 L252 84 L222 44 L190 34 C180 56 120 56 110 34 Z",
    neck: "M110 34 C120 56 180 56 190 34",
  },
};

export const FIT_LABEL: Record<Fit, string> = {
  classic: "Classic",
  oversized: "Oversized",
  crop: "Crop",
  baby: "Baby tee",
};

export const PLACEMENTS: Record<Placement, { side: Side; label: string }> = {
  "center-chest": { side: "front", label: "Center chest" },
  "left-chest": { side: "front", label: "Left chest" },
  "full-front": { side: "front", label: "Full front" },
  "full-back": { side: "back", label: "Full back" },
  "upper-back": { side: "back", label: "Upper back" },
};

export const ALL_PLACEMENTS = Object.keys(PLACEMENTS) as Placement[];

type Box = { left: number; top: number; width: number; height: number };

/** Print areas in % of the garment box, tuned per fit. */
const BOXES: Record<"long" | "short", Record<Placement, Box>> = {
  long: {
    "center-chest": { left: 33, top: 24, width: 34, height: 24 },
    "left-chest": { left: 57, top: 21, width: 12, height: 10 },
    "full-front": { left: 29, top: 22, width: 42, height: 50 },
    "full-back": { left: 28, top: 18, width: 44, height: 46 },
    "upper-back": { left: 35, top: 11, width: 30, height: 8 },
  },
  short: {
    "center-chest": { left: 34, top: 25, width: 32, height: 22 },
    "left-chest": { left: 56, top: 22, width: 11, height: 9 },
    "full-front": { left: 31, top: 22, width: 38, height: 44 },
    "full-back": { left: 31, top: 20, width: 38, height: 44 },
    "upper-back": { left: 36, top: 14, width: 28, height: 8 },
  },
};

export function placementBox(fit: Fit, placement: Placement): Box {
  return BOXES[fit === "crop" || fit === "baby" ? "short" : "long"][placement];
}

export function placementsForSide(side: Side): Placement[] {
  return ALL_PLACEMENTS.filter((p) => PLACEMENTS[p].side === side);
}

/** Rough luminance check so printed text stays readable on the garment. */
export function isDark(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
}
