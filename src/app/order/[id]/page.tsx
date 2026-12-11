import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckIcon } from "@/components/Icons";
import { OrderItems } from "@/components/OrderItems";
import { getSession } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { getOrderForUser, STATUS_LABEL } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const { id } = await params;
  if (!session) redirect(`/login?next=/order/${id}`);
  const order = await getOrderForUser(id, session.sub, session.role === "admin");
  if (!order) notFound();
  const confirmed = order.status !== "pending" || order.paymentMethod === "cod";
  return (
    <section className="mx-auto max-w-3xl px-4 pb-28 pt-10 sm:px-8">
      <div className="glass rounded-[32px] p-7 sm:p-10">
        <div className="text-center">
          <div className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border ${confirmed ? "border-green-400/60 bg-green-400/15 text-green-300" : "border-amber-300/60 bg-amber-300/15 text-amber-200"}`}>
            <CheckIcon className="h-7 w-7" />
          </div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{confirmed ? "Order confirmed" : "Waiting for payment"}</h1>
          <p className="mt-2 text-muted">
            Order #{order.number} · {STATUS_LABEL[order.status]}
            {order.paymentMethod === "cod" ? " · Cash on delivery" : ""}
          </p>
        </div>
        <div className="mt-8"><OrderItems items={order.items} /></div>
        <div className="mt-4 space-y-1 border-t border-white/15 pt-4 text-[15px]">
          <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-muted">Shipping</span><span>{order.shipping ? formatPrice(order.shipping) : "Free"}</span></div>
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatPrice(order.total)}</span></div>
        </div>
        <p className="mt-6 text-sm text-muted">Delivering to {order.address.name}, {order.address.line1}, {order.address.city} {order.address.pincode}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/account" className="btn-glass">See all orders</Link>
          <Link href="/shop" className="btn">Continue shopping</Link>
        </div>
      </div>
    </section>
  );
}
