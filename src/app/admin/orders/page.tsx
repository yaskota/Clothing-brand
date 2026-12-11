import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { OrderItems } from "@/components/OrderItems";
import { formatPrice } from "@/lib/money";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/orders";

type SP = Promise<{ status?: string }>;

export default async function AdminOrders({ searchParams }: { searchParams: SP }) {
  const { status } = await searchParams;
  const filter = status && status in STATUS_LABEL ? (status as keyof typeof STATUS_LABEL) : undefined;
  const rows = await db.query.orders.findMany({
    where: filter ? eq(orders.status, filter) : undefined,
    with: { items: true },
    orderBy: desc(orders.createdAt),
    limit: 100,
  });
  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight">Orders</h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link href="/admin/orders" className={`rounded-full px-3.5 py-2 ${!filter ? "bg-paper font-bold text-ink" : "bg-white/10"}`}>All</Link>
        {Object.entries(STATUS_LABEL).map(([k, v]) => (
          <Link key={k} href={`/admin/orders?status=${k}`} className={`rounded-full px-3.5 py-2 ${filter === k ? "bg-paper font-bold text-ink" : "bg-white/10"}`}>{v}</Link>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-4">
        {rows.map((o) => (
          <details key={o.id} className="glass group rounded-3xl p-5">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-display text-lg font-bold">#{o.number}</span>
              <span className="text-sm text-muted">{o.address.name} · {o.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              <span className="text-sm">{o.items.reduce((n, i) => n + i.qty, 0)} items · {formatPrice(o.total)} · {o.paymentMethod === "cod" ? "COD" : "Online"}</span>
              {o.items.some((i) => i.front || i.back) && <span className="rounded-full bg-gradient-to-r from-pink-300 to-violet-300 px-2.5 py-1 text-xs font-bold text-ink">Custom print</span>}
              <span className={`ml-auto rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
            </summary>
            <div className="mt-4 flex flex-wrap gap-6 border-t border-white/10 pt-4">
              <div className="min-w-0 flex-[2_1_420px]"><OrderItems items={o.items} /></div>
              <div className="min-w-0 flex-[1_1_240px] text-sm">
                <p className="font-semibold">Ship to</p>
                <p className="mt-1 leading-relaxed text-muted">{o.address.name}<br />{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ""}<br />{o.address.city}, {o.address.state} {o.address.pincode}<br />{o.address.phone} · {o.email}</p>
                {o.razorpayPaymentId && <p className="mt-2 text-xs text-subtle">Payment: {o.razorpayPaymentId}</p>}
                <div className="mt-4"><StatusSelect id={o.id} status={o.status} /></div>
              </div>
            </div>
          </details>
        ))}
        {rows.length === 0 && <p className="glass rounded-3xl p-6 text-muted">No orders here yet.</p>}
      </div>
    </div>
  );
}
