import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { mockPayments, verifyPaymentSignature } from "@/lib/razorpay";

const schema = z.object({
  orderId: z.string().uuid(),
  razorpay_order_id: z.string().optional(),
  razorpay_payment_id: z.string().optional(),
  razorpay_signature: z.string().optional(),
  mock: z.boolean().optional(),
});

export const POST = handle(async (req: Request) => {
  const session = await getSession();
  if (!session) throw new HttpError("Please log in", 401);
  const body = await parseJson(req, schema);
  const order = await db.query.orders.findFirst({ where: and(eq(orders.id, body.orderId), eq(orders.userId, session.sub)) });
  if (!order) throw new HttpError("Order not found", 404);
  if (order.status !== "pending") return ok({ ok: true });

  if (body.mock) {
    if (!mockPayments()) throw new HttpError("Test payments are disabled", 403);
    await db.update(orders).set({ status: "paid", paidAt: new Date(), razorpayPaymentId: "mock" }).where(eq(orders.id, order.id));
    return ok({ ok: true });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || razorpay_order_id !== order.razorpayOrderId)
    throw new HttpError("Payment details are missing", 400);
  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature))
    throw new HttpError("Payment could not be verified", 400);

  await db
    .update(orders)
    .set({ status: "paid", paidAt: new Date(), razorpayPaymentId: razorpay_payment_id })
    .where(and(eq(orders.id, order.id), eq(orders.status, "pending")));
  return ok({ ok: true });
});
