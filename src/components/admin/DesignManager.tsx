"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Design } from "@/db/schema";
import { ALL_PLACEMENTS, PLACEMENTS, type Placement } from "@/lib/garments";
import { formatPrice } from "@/lib/money";
import { GarmentPreview } from "../Garment";
import { ImageUpload } from "./ImageUpload";

export function DesignManager({ designs }: { designs: Design[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [placements, setPlacements] = useState<Placement[]>(["center-chest"]);
  const [price, setPrice] = useState("149");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = (p: Placement) => setPlacements((ps) => (ps.includes(p) ? ps.filter((x) => x !== p) : [...ps, p]));
  const makeBest = (p: Placement) => setPlacements((ps) => [p, ...ps.filter((x) => x !== p)]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) return setError("Upload the design image first");
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/designs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, imageUrl, placements, price: Math.round(Number(price) * 100), active: true }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not save");
    setName("");
    setImageUrl("");
    setPlacements(["center-chest"]);
    router.refresh();
  };

  const setActive = async (d: Design, active: boolean) => {
    await fetch(`/api/admin/designs/${d.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active }) });
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={create} className="glass flex flex-wrap gap-6 rounded-3xl p-6">
        <div className="min-w-0 flex-[1_1_260px]">
          <h2 className="font-display text-xl font-bold">Upload a design</h2>
          <p className="mt-1 text-sm text-muted">Use a PNG with a transparent background so it sits nicely on every colour.</p>
          <div className="mt-4">
            {imageUrl ? (
              <div className="flex items-center gap-3">
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-white/90 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="" className="max-h-full max-w-full object-contain" />
                </div>
                <button type="button" onClick={() => setImageUrl("")} className="text-sm underline">Change</button>
              </div>
            ) : (
              <ImageUpload folder="designs" label="Upload design image" onUploaded={setImageUrl} />
            )}
          </div>
          <label className="mt-4 block text-[13px] font-semibold">Name<input required value={name} onChange={(e) => setName(e.target.value)} className="glass-input mt-1.5" /></label>
          <label className="mt-3 block text-[13px] font-semibold">Extra price (₹)<input type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="glass-input mt-1.5" /></label>
        </div>
        <div className="min-w-0 flex-[1_1_300px]">
          <p className="text-[13px] font-semibold">Suggested places to print</p>
          <p className="text-xs text-subtle">Tick where it looks good. ★ is shown to customers as the best spot.</p>
          <div className="mt-3 flex flex-col gap-2">
            {ALL_PLACEMENTS.map((p) => {
              const on = placements.includes(p);
              return (
                <div key={p} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2">
                  <label className="flex flex-1 items-center gap-2 text-sm"><input type="checkbox" checked={on} onChange={() => toggle(p)} className="h-4 w-4 accent-pink-300" />{PLACEMENTS[p].label} <span className="text-xs text-subtle">({PLACEMENTS[p].side})</span></label>
                  {on && (placements[0] === p ? <span className="text-xs font-bold text-pink">★ Best</span> : <button type="button" onClick={() => makeBest(p)} className="text-xs underline">Make best</button>)}
                </div>
              );
            })}
          </div>
          {imageUrl && placements[0] && (
            <div className="mt-4 w-40"><GarmentPreview fit="classic" colorHex="#FFFFFF" print={{ imageUrl, designName: name, placement: placements[0] }} /></div>
          )}
          {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
          <button disabled={busy || placements.length === 0} className="btn mt-4">{busy ? "Saving…" : "Add to Studio"}</button>
        </div>
      </form>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {designs.map((d) => (
          <article key={d.id} className={`glass rounded-3xl p-3 ${d.active ? "" : "opacity-50"}`}>
            <div className="flex aspect-square items-center justify-center rounded-2xl bg-white/90 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.imageUrl} alt={d.name} className="max-h-full max-w-full object-contain" />
            </div>
            <div className="px-1 pt-3 text-sm">
              <p className="font-semibold">{d.name}</p>
              <p className="text-xs text-muted">+{formatPrice(d.price)} · ★ {PLACEMENTS[d.placements[0]]?.label}</p>
              <button onClick={() => setActive(d, !d.active)} className="mt-2 text-xs font-semibold underline">{d.active ? "Hide from Studio" : "Show in Studio"}</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
