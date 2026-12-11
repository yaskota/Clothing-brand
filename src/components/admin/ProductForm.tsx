"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/db/schema";
import { ImageUpload } from "./ImageUpload";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const PRESETS = {
  men: [{ name: "Pure white", hex: "#FFFFFF" }, { name: "Black", hex: "#121212" }, { name: "Navy blue", hex: "#1E2A4A" }],
  women: [{ name: "Pink", hex: "#F7B8CF" }, { name: "Black", hex: "#121212" }, { name: "Light blue", hex: "#BCD7F2" }],
};
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [f, setF] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    description: product?.description ?? "",
    section: product?.section ?? "men",
    fit: product?.fit ?? "classic",
    fabric: product?.fabric ?? "250 GSM heavyweight cotton",
    price: product ? String(product.price / 100) : "",
    compareAtPrice: product?.compareAtPrice ? String(product.compareAtPrice / 100) : "",
    colors: product?.colors ?? PRESETS.men,
    sizes: product?.sizes ?? ["S", "M", "L", "XL"],
    images: product?.images ?? [],
    customizable: product?.customizable ?? true,
    featured: product?.featured ?? false,
    active: product?.active ?? true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = {
      ...f,
      slug: f.slug || slugify(f.name),
      price: Math.round(Number(f.price) * 100),
      compareAtPrice: f.compareAtPrice ? Math.round(Number(f.compareAtPrice) * 100) : null,
    };
    const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      method: product ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setError(data.error ?? "Could not save");
    router.push("/admin/products");
    router.refresh();
  };

  const field = "text-[13px] font-semibold";
  return (
    <form onSubmit={save} className="glass flex flex-col gap-5 rounded-3xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={field}>Name<input required value={f.name} onChange={(e) => set("name", e.target.value)} className="glass-input mt-1.5" /></label>
        <label className={field}>URL name<input value={f.slug} placeholder={slugify(f.name) || "auto from name"} onChange={(e) => set("slug", slugify(e.target.value))} className="glass-input mt-1.5" /></label>
        <label className={`${field} sm:col-span-2`}>Description<textarea rows={3} value={f.description} onChange={(e) => set("description", e.target.value)} className="glass-input mt-1.5 !h-auto py-3" /></label>
        <label className={field}>Section
          <select value={f.section} onChange={(e) => { const s = e.target.value as "men" | "women"; setF((x) => ({ ...x, section: s, colors: product ? x.colors : PRESETS[s] })); }} className="glass-input mt-1.5 !bg-[#1a1a26]">
            <option value="men">Men</option><option value="women">Women</option>
          </select>
        </label>
        <label className={field}>Fit
          <select value={f.fit} onChange={(e) => set("fit", e.target.value as typeof f.fit)} className="glass-input mt-1.5 !bg-[#1a1a26]">
            <option value="classic">Classic tee</option><option value="oversized">Oversized tee</option><option value="crop">Crop tee</option><option value="baby">Baby tee</option>
          </select>
        </label>
        <label className={field}>Fabric<input value={f.fabric} onChange={(e) => set("fabric", e.target.value)} className="glass-input mt-1.5" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={field}>Price (₹)<input required type="number" min="1" step="1" value={f.price} onChange={(e) => set("price", e.target.value)} className="glass-input mt-1.5" /></label>
          <label className={field}>Was (₹)<input type="number" min="0" step="1" value={f.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value)} className="glass-input mt-1.5" /></label>
        </div>
      </div>

      <div>
        <p className={field}>Colours</p>
        <div className="mt-2 flex flex-col gap-2">
          {f.colors.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="color" aria-label={`Colour ${i + 1}`} value={c.hex} onChange={(e) => set("colors", f.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value.toUpperCase() } : x)))} className="h-11 w-14 rounded-xl border border-white/20 bg-transparent" />
              <input aria-label={`Colour ${i + 1} name`} value={c.name} onChange={(e) => set("colors", f.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className="glass-input max-w-xs" />
              <button type="button" onClick={() => set("colors", f.colors.filter((_, j) => j !== i))} className="h-11 px-3 text-sm text-muted underline">Remove</button>
            </div>
          ))}
          <button type="button" onClick={() => set("colors", [...f.colors, { name: "New colour", hex: "#888888" }])} className="btn-glass !h-10 w-fit text-sm">+ Add colour</button>
        </div>
      </div>

      <fieldset>
        <legend className={field}>Sizes</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIZES.map((s) => {
            const on = f.sizes.includes(s);
            return (
              <button type="button" key={s} aria-pressed={on} onClick={() => set("sizes", on ? f.sizes.filter((x) => x !== s) : SIZES.filter((x) => x === s || f.sizes.includes(x)))} className={`h-11 w-14 rounded-xl border text-sm font-bold ${on ? "border-paper bg-paper text-ink" : "border-white/20"}`}>{s}</button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <p className={field}>Photos <span className="font-normal text-subtle">(optional — without photos the shop shows a drawn tee in the product colour)</span></p>
        <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {f.images.map((src) => (
            <div key={src} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => set("images", f.images.filter((x) => x !== src))} aria-label="Remove photo" className="absolute right-1 top-1 h-8 w-8 rounded-full bg-ink/80 text-sm">✕</button>
            </div>
          ))}
        </div>
        <div className="mt-3"><ImageUpload folder="products" multiple label="Upload photos" onUploaded={(url) => setF((s) => ({ ...s, images: [...s.images, url] }))} /></div>
      </div>

      <div className="flex flex-wrap gap-5 text-sm">
        {([["customizable", "Customers can customize it in the Studio"], ["featured", "Feature on home page"], ["active", "Visible in the shop"]] as const).map(([k, label]) => (
          <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={f[k]} onChange={(e) => set(k, e.target.checked)} className="h-4 w-4 accent-pink-300" />{label}</label>
        ))}
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-400/50 bg-red-400/15 p-3 text-sm">{error}</p>}
      <div className="flex gap-3">
        <button disabled={busy} className="btn">{busy ? "Saving…" : product ? "Save changes" : "Publish product"}</button>
        <button type="button" onClick={() => router.back()} className="btn-glass">Cancel</button>
      </div>
    </form>
  );
}
