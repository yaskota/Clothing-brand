"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GarmentPreview } from "../Garment";
import { CheckIcon, HeartIcon } from "../Icons";
import { FIT_LABEL, PLACEMENTS, placementsForSide, type Fit, type Placement, type Side } from "@/lib/garments";
import { formatPrice, TEXT_PRICE } from "@/lib/money";
import { useHydrated, useShop, type ClientPrint } from "@/store/cart";

export type StudioProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  section: "men" | "women";
  fit: Fit;
  fabric: string;
  price: number;
  compareAtPrice: number | null;
  colors: { name: string; hex: string }[];
  sizes: string[];
  images: string[];
  customizable: boolean;
};
export type StudioDesign = { id: string; name: string; imageUrl: string; placements: Placement[]; price: number };

type Choice = { designId: string | null; placement: Placement; text: string };
const LABELS = Object.fromEntries(Object.entries(PLACEMENTS).map(([k, v]) => [k, v.label])) as Record<Placement, string>;
const DEFAULT_SPOT: Record<Side, Placement> = { front: "center-chest", back: "full-back" };

export function Studio({ product, designs, startCustomizing }: { product: StudioProduct; designs: StudioDesign[]; startCustomizing?: boolean }) {
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState<string | null>(null);
  const [side, setSide] = useState<Side>("front");
  const [choices, setChoices] = useState<Record<Side, Choice | null>>({ front: null, back: null });
  const [customizing, setCustomizing] = useState(Boolean(startCustomizing && product.customizable));
  const [review, setReview] = useState(false);
  const [added, setAdded] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [photo, setPhoto] = useState(0);

  const add = useShop((s) => s.add);
  const toggleWish = useShop((s) => s.toggleWish);
  const hydrated = useHydrated();
  const wished = useShop((s) => s.wishlist.some((w) => w.productId === product.id)) && hydrated;

  const byId = useMemo(() => new Map(designs.map((d) => [d.id, d])), [designs]);
  const sideDesigns = designs.filter((d) => d.placements.some((p) => PLACEMENTS[p].side === side));

  const toPrint = (c: Choice | null): ClientPrint | null => {
    if (!c || (!c.designId && !c.text.trim())) return null;
    const d = c.designId ? byId.get(c.designId) : undefined;
    return { designId: d?.id ?? null, designName: d?.name ?? null, imageUrl: d?.imageUrl ?? null, placement: c.placement, text: c.text.trim() || null };
  };
  const front = toPrint(choices.front);
  const back = toPrint(choices.back);
  const current = side === "front" ? front : back;
  const currentChoice = choices[side];

  const sidePrice = (p: ClientPrint | null) => (p ? (p.designId ? byId.get(p.designId)?.price ?? 0 : 0) + (p.text ? TEXT_PRICE : 0) : 0);
  const unitPrice = product.price + sidePrice(front) + sidePrice(back);

  const suggested: Placement[] = (() => {
    const d = currentChoice?.designId ? byId.get(currentChoice.designId) : undefined;
    const fromDesign = d?.placements.filter((p) => PLACEMENTS[p].side === side) ?? [];
    const rest = placementsForSide(side).filter((p) => !fromDesign.includes(p));
    return [...fromDesign, ...rest];
  })();

  const update = (patch: Partial<Choice>) =>
    setChoices((c) => {
      const prev = c[side] ?? { designId: null, placement: DEFAULT_SPOT[side], text: "" };
      return { ...c, [side]: { ...prev, ...patch } };
    });

  const pickDesign = (id: string | null) => {
    if (!id) return update({ designId: null });
    const d = byId.get(id)!;
    const spot = d.placements.find((p) => PLACEMENTS[p].side === side) ?? DEFAULT_SPOT[side];
    update({ designId: id, placement: spot });
    setAdded(false);
  };

  const startAdd = () => {
    if (!size) return setSizeError(true);
    if (front || back) setReview(true);
    else confirmAdd();
  };
  const confirmAdd = () => {
    if (!size) return;
    add({
      productId: product.id, slug: product.slug, name: product.name, fit: product.fit,
      colorName: color.name, colorHex: color.hex, size, qty: 1, unitPrice,
      image: product.images[0] ?? null, front, back,
    });
    setReview(false);
    setAdded(true);
  };

  const showPhoto = !customizing && product.images.length > 0;

  return (
    <div className="flex flex-wrap gap-6 lg:gap-8">
      <div className="min-w-0 flex-[1_1_520px]">
        <div className="glass relative flex aspect-square items-center justify-center overflow-hidden rounded-[32px]">
          {showPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[photo]} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <>
              {customizing && (
                <div className="glass absolute left-4 top-4 z-10 flex rounded-2xl p-1" role="tablist" aria-label="Side">
                  {(["front", "back"] as Side[]).map((s) => (
                    <button key={s} role="tab" aria-selected={side === s} onClick={() => setSide(s)} className={`h-10 rounded-xl px-5 text-[13px] font-bold capitalize ${side === s ? "bg-paper text-ink" : ""}`}>
                      {s}
                      {(s === "front" ? front : back) && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-pink-400 align-middle" />}
                    </button>
                  ))}
                </div>
              )}
              <span className="glass absolute right-4 top-5 rounded-full px-3 py-1.5 text-xs font-semibold">{customizing ? "Live preview" : FIT_LABEL[product.fit]}</span>
              <div className="w-[74%]" style={{ transform: `rotateY(${side === "back" ? 360 : 0}deg)`, transition: "transform .9s cubic-bezier(.6,0,.3,1)" }}>
                <GarmentPreview
                  fit={product.fit}
                  colorHex={color.hex}
                  label={`${product.name} in ${color.name}, ${side}`}
                  print={customizing ? current : null}
                  suggestions={customizing && !current ? placementsForSide(side).filter((p) => p !== "full-front") : undefined}
                  suggestionLabels={LABELS}
                  onPickPlacement={(p) => update({ placement: p })}
                  activePlacement={currentChoice?.placement}
                />
              </div>
              {customizing && !current && <p className="absolute bottom-4 inset-x-0 text-center text-xs text-subtle">Pick a design or tap a dashed spot</p>}
            </>
          )}
        </div>
        {product.images.length > 0 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {product.images.map((src, i) => (
              <button key={src} onClick={() => { setCustomizing(false); setPhoto(i); }} aria-label={`Photo ${i + 1}`} className={`h-20 w-16 flex-none overflow-hidden rounded-xl border ${showPhoto && photo === i ? "border-pink-300" : "border-white/15"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
            {product.customizable && (
              <button onClick={() => setCustomizing(true)} className={`glass h-20 flex-none rounded-xl px-3 text-xs font-bold ${customizing ? "!border-pink-300" : ""}`}>Design it</button>
            )}
          </div>
        )}
      </div>

      <div className="glass min-w-0 flex-[1_1_420px] rounded-[32px] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[.14em] text-subtle">{product.section === "men" ? "Men" : "Women"} · {FIT_LABEL[product.fit]}</p>
            <h1 className="mt-1.5 font-display text-[34px] font-bold leading-tight tracking-[-0.03em] sm:text-[40px]">{product.name}</h1>
            <p className="text-sm text-muted">{product.fabric}</p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-bold">{formatPrice(unitPrice)}</p>
            {product.compareAtPrice && product.compareAtPrice > product.price && <p className="text-sm text-subtle line-through">{formatPrice(product.compareAtPrice)}</p>}
          </div>
        </div>
        {product.description && <p className="mt-4 text-[15px] leading-relaxed text-muted">{product.description}</p>}

        <fieldset className="mt-6">
          <legend className="mb-3 text-xs font-bold uppercase tracking-[.1em] text-muted">Colour · <span className="normal-case tracking-normal text-paper">{color.name}</span></legend>
          <div className="flex flex-wrap gap-3.5">
            {product.colors.map((c) => (
              <button key={c.name} onClick={() => setColor(c)} aria-label={c.name} aria-pressed={c.name === color.name} className={`h-11 w-11 rounded-full border border-white/40 outline-2 outline-offset-[3px] ${c.name === color.name ? "outline outline-pink-300" : ""}`} style={{ background: c.hex }} />
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="mb-3 text-xs font-bold uppercase tracking-[.1em] text-muted">Size {sizeError && !size && <span className="ml-2 normal-case tracking-normal text-pink-300">Please pick a size</span>}</legend>
          <div className="grid grid-cols-6 gap-2">
            {product.sizes.map((s) => (
              <button key={s} onClick={() => { setSize(s); setSizeError(false); }} aria-pressed={size === s} className={`h-11 rounded-xl border text-sm font-bold ${size === s ? "border-paper bg-paper text-ink" : "border-white/20 bg-white/5"}`}>{s}</button>
            ))}
          </div>
        </fieldset>

        {product.customizable && !customizing && (
          <button onClick={() => setCustomizing(true)} className="btn-glass mt-6 w-full">✦ Customize with your own design</button>
        )}

        {customizing && (
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[.03] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[.1em] text-muted">Design · {side}</p>
              {current && <button onClick={() => setChoices((c) => ({ ...c, [side]: null }))} className="text-xs font-semibold text-pink underline">Remove {side} print</button>}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {sideDesigns.map((d) => (
                <button key={d.id} onClick={() => pickDesign(d.id)} aria-pressed={currentChoice?.designId === d.id} title={`${d.name} · +${formatPrice(d.price)}`} className={`relative flex aspect-square items-center justify-center rounded-2xl bg-white/90 p-2 ${currentChoice?.designId === d.id ? "ring-2 ring-pink-400 ring-offset-2 ring-offset-ink" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.imageUrl} alt={d.name} className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>
            {currentChoice?.designId && (
              <div className="mt-4">
                <p className="mb-2 text-xs text-muted">Where to print — suggested for this design</p>
                <div className="flex flex-wrap gap-2">
                  {suggested.map((p, i) => (
                    <button key={p} onClick={() => update({ placement: p })} aria-pressed={currentChoice.placement === p} className={`h-9 rounded-full px-3.5 text-xs font-bold ${currentChoice.placement === p ? "bg-paper text-ink" : "border border-white/20 bg-white/5"}`}>
                      {LABELS[p]}{i === 0 && byId.get(currentChoice.designId!)?.placements.includes(p) ? " ★" : ""}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <label className="mt-4 block text-[13px] font-semibold">
              Add your own text <span className="font-normal text-subtle">(+{formatPrice(TEXT_PRICE)}, max 24)</span>
              <input value={currentChoice?.text ?? ""} onChange={(e) => update({ text: e.target.value.slice(0, 24) })} placeholder="e.g. your name" className="glass-input mt-2" />
            </label>
          </div>
        )}

        <div className="mt-6 flex gap-2.5">
          <button onClick={startAdd} className="btn flex-1">{front || back ? "Review & add to bag" : "Add to bag"} · {formatPrice(unitPrice)}</button>
          <button
            onClick={() => toggleWish({ productId: product.id, slug: product.slug, name: product.name, fit: product.fit, price: product.price, colorHex: color.hex, image: product.images[0] ?? null })}
            aria-pressed={wished}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            className={`glass flex h-[52px] w-[52px] flex-none items-center justify-center rounded-2xl ${wished ? "text-pink-400" : ""}`}
          >
            <HeartIcon className="h-[22px] w-[22px]" filled={wished} />
          </button>
        </div>
        {added && (
          <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-green-400/50 bg-green-400/15 px-4 py-3 text-sm font-semibold">
            <span className="flex items-center gap-2"><CheckIcon className="h-4 w-4" /> Added to your bag</span>
            <Link href="/cart" className="underline">View bag</Link>
          </div>
        )}
        {(front || back) && <p className="mt-3 text-xs text-subtle">Custom pieces are printed after payment and can&apos;t be returned unless faulty.</p>}
      </div>

      {review && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/70 p-3 backdrop-blur-md sm:items-center" role="dialog" aria-modal="true" aria-labelledby="review-title">
          <div className="glass max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[28px] !bg-[rgba(24,24,38,.92)] p-6">
            <h2 id="review-title" className="font-display text-2xl font-bold">Check your design</h2>
            <p className="mt-1 text-sm text-muted">This is how it will be printed. Make sure it looks right before adding it to your bag.</p>
            <div className="mt-5 grid grid-cols-2 gap-4">
              {(["front", "back"] as Side[]).map((s) => (
                <figure key={s} className="rounded-2xl bg-white/5 p-3">
                  <GarmentPreview fit={product.fit} colorHex={color.hex} print={s === "front" ? front : back} label={`${s} preview`} />
                  <figcaption className="mt-2 text-center text-xs text-muted">
                    {s === "front" ? "Front" : "Back"}: {(() => { const p = s === "front" ? front : back; return p ? [p.designName, p.text && `“${p.text}”`].filter(Boolean).join(" + ") + ` · ${LABELS[p.placement]}` : "plain"; })()}
                  </figcaption>
                </figure>
              ))}
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
              <div className="rounded-xl bg-white/5 p-3"><dt className="text-subtle">Colour</dt><dd className="font-bold">{color.name}</dd></div>
              <div className="rounded-xl bg-white/5 p-3"><dt className="text-subtle">Size</dt><dd className="font-bold">{size}</dd></div>
              <div className="rounded-xl bg-white/5 p-3"><dt className="text-subtle">Price</dt><dd className="font-bold">{formatPrice(unitPrice)}</dd></div>
            </dl>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setReview(false)} className="btn-glass flex-1">Edit design</button>
              <button onClick={confirmAdd} className="btn-gradient flex-1">Looks good — add to bag</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
