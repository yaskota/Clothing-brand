import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { verifyWebhookSignature } from "@/lib/razorpay";

/** Backup for when a customer closes the tab before the browser confirms payment. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? ""))
    return new Response("Invalid signature", { status: 400 });

  const event = JSON.parse(raw) as {
    event: string;
    payload?: { payment?: { entity?: { id: string; order_id: string } } };
  };
  const payment = event.payload?.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && payment?.order_id) {
    await db
      .update(orders)
      .set({ status: "paid", paidAt: new Date(), razorpayPaymentId: payment.id })
      .where(and(eq(orders.razorpayOrderId, payment.order_id), eq(orders.status, "pending")));
  }
  return new Response("ok");
}
