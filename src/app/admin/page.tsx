import Link from "next/link";
import { count, eq, inArray, sum } from "drizzle-orm";
import { db } from "@/db";
import { designs, orders, products } from "@/db/schema";
import { formatPrice } from "@/lib/money";

export default async function AdminHome() {
  const [[toPrint], [revenue], [productCount], [designCount]] = await Promise.all([
    db.select({ n: count() }).from(orders).where(inArray(orders.status, ["paid", "printing"])),
    db.select({ total: sum(orders.total) }).from(orders).where(inArray(orders.status, ["paid", "printing", "shipped", "delivered"])),
    db.select({ n: count() }).from(products).where(eq(products.active, true)),
    db.select({ n: count() }).from(designs).where(eq(designs.active, true)),
  ]);
  const cards = [
    ["Orders to make", String(toPrint.n), "/admin/orders"],
    ["Paid revenue", formatPrice(Number(revenue.total ?? 0)), "/admin/orders"],
    ["Live products", String(productCount.n), "/admin/products"],
    ["Designs in Studio", String(designCount.n), "/admin/designs"],
  ];
  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="glass rounded-3xl p-5 hover:bg-white/10">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold">{value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/products/new" className="btn">+ Add product</Link>
        <Link href="/admin/designs" className="btn-glass">+ Upload design</Link>
      </div>
    </div>
  );
}
