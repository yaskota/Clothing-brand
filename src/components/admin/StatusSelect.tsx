"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { STATUS_LABEL } from "@/lib/order-status";

export function StatusSelect({ id, status }: { id: string; status: keyof typeof STATUS_LABEL }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  return (
    <select
      aria-label="Order status"
      value={value}
      disabled={busy}
      onChange={async (e) => {
        const next = e.target.value as typeof status;
        setValue(next);
        setBusy(true);
        await fetch(`/api/admin/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }) });
        setBusy(false);
        router.refresh();
      }}
      className="h-10 rounded-xl border border-white/20 bg-[#1a1a26] px-2 text-sm"
    >
      {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </select>
  );
}
