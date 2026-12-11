"use client";

import { useState, type ReactNode } from "react";
import { ProductRail } from "./ProductRail";

export function Bestsellers({ men, women }: { men: ReactNode; women: ReactNode }) {
  const [tab, setTab] = useState<"men" | "women">("men");
  return (
    <ProductRail
      title="Bestsellers"
      href={`/shop?section=${tab}`}
      tabs={
        <div className="glass flex rounded-full p-1" role="tablist" aria-label="Bestsellers for">
          {(["men", "women"] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`h-9 rounded-full px-4 text-[12px] font-bold uppercase tracking-[.12em] ${tab === t ? "bg-paper text-ink" : ""}`}>
              {t}
            </button>
          ))}
        </div>
      }
    >
      {tab === "men" ? men : women}
    </ProductRail>
  );
}
