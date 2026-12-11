import type { OrderItem } from "@/db/schema";
import { formatPrice } from "@/lib/money";
import { GarmentPreview } from "./Garment";
import { printLabel } from "./PrintSummary";

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className="divide-y divide-white/10">
      {items.map((i) => (
        <li key={i.id} className="flex flex-wrap items-center gap-4 py-4">
          <div className="flex gap-2">
            <GarmentPreview fit={i.fit} colorHex={i.colorHex} print={i.front} className="w-20" label={`${i.productName} front`} />
            {i.back && <GarmentPreview fit={i.fit} colorHex={i.colorHex} print={i.back} className="w-14" label="back" />}
          </div>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">{i.productName} <span className="font-normal text-subtle">×{i.qty}</span></p>
            <p className="text-muted">{i.colorName} · Size {i.size}</p>
            {i.front && <p className="text-xs text-muted">Front: {printLabel(i.front)}</p>}
            {i.back && <p className="text-xs text-muted">Back: {printLabel(i.back)}</p>}
          </div>
          <span className="text-sm font-semibold">{formatPrice(i.unitPrice * i.qty)}</span>
        </li>
      ))}
    </ul>
  );
}
