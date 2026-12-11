import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { Garment } from "@/components/Garment";
import { FIT_LABEL } from "@/lib/garments";
import { formatPrice } from "@/lib/money";

export default async function AdminProducts() {
  const rows = await db.select().from(products).orderBy(desc(products.createdAt));
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-bold tracking-tight">Products</h1>
        <Link href="/admin/products/new" className="btn">+ Add product</Link>
      </div>
      <div className="glass mt-6 overflow-x-auto rounded-3xl">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-subtle">
            <tr><th className="p-4">Product</th><th className="p-4">Section</th><th className="p-4">Price</th><th className="p-4">Colours</th><th className="p-4">Status</th><th className="p-4" /></tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-white/10">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0]} alt="" className="h-12 w-10 rounded-lg object-cover" />
                    ) : (
                      <Garment fit={p.fit} color={p.colors[0]?.hex ?? "#fff"} className="w-10" shadow={false} />
                    )}
                    <span className="font-semibold">{p.name}</span>
                  </div>
                </td>
                <td className="p-4 text-muted">{p.section === "men" ? "Men" : "Women"} · {FIT_LABEL[p.fit]}</td>
                <td className="p-4">{formatPrice(p.price)}</td>
                <td className="p-4"><div className="flex gap-1">{p.colors.map((c) => <span key={c.name} title={c.name} className="h-4 w-4 rounded-full border border-white/40" style={{ background: c.hex }} />)}</div></td>
                <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold text-ink ${p.active ? "bg-green-200" : "bg-white/50"}`}>{p.active ? "Live" : "Hidden"}</span>{p.featured && <span className="ml-1.5 rounded-full bg-violet-200 px-2.5 py-1 text-xs font-bold text-ink">Featured</span>}</td>
                <td className="p-4 text-right"><Link href={`/admin/products/${p.id}`} className="font-semibold underline">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-muted">No products yet.</p>}
      </div>
    </div>
  );
}
