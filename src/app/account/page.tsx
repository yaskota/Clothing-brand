import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { OrderItems } from "@/components/OrderItems";
import { getSession } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { getUserOrders, STATUS_LABEL, STATUS_STYLE } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your account" };

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/account");
  const orders = await getUserOrders(session.sub);
  return (
    <section className="mx-auto max-w-4xl px-4 pb-28 pt-8 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Hi {session.name.split(" ")[0]}</p>
          <h1 className="font-display text-4xl font-bold tracking-tight">Your orders</h1>
        </div>
        <div className="flex gap-2">
          {session.role === "admin" && <Link href="/admin" className="btn">Admin</Link>}
          <LogoutButton />
        </div>
      </div>
      {orders.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-10 text-center"><p>No orders yet.</p><Link href="/shop" className="btn mt-5">Start shopping</Link></div>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {orders.map((o) => (
            <article key={o.id} className="glass rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link href={`/order/${o.id}`} className="font-display text-lg font-bold">Order #{o.number}</Link>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_STYLE[o.status]}`}>{STATUS_LABEL[o.status]}</span>
              </div>
              <p className="text-sm text-subtle">{o.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })} · {formatPrice(o.total)}</p>
              <OrderItems items={o.items} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
