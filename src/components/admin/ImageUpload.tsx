"use client";

import { useState } from "react";
import { UploadIcon } from "../Icons";

export function ImageUpload({ folder, onUploaded, label = "Upload image", multiple = false }: { folder: "products" | "designs"; onUploaded: (url: string) => void; label?: string; multiple?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Upload failed");
      else onUploaded(data.url);
    }
    setBusy(false);
  };
  return (
    <div>
      <label className="flex h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/35 bg-white/[.04] text-sm font-semibold hover:bg-white/[.08]">
        <UploadIcon className="h-5 w-5" />
        {busy ? "Uploading…" : label}
        <span className="text-xs font-normal text-subtle">PNG, JPG or WEBP · up to 5 MB</span>
        <input type="file" accept="image/png,image/jpeg,image/webp" multiple={multiple} className="sr-only" onChange={(e) => upload(e.target.files)} disabled={busy} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </div>
  );
}
