import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { shippingFor } from "@/lib/money";
import { priceLines } from "@/lib/pricing";
import { createRazorpayOrder, mockPayments, razorpayEnabled } from "@/lib/razorpay";
import { checkoutSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const session = await getSession();
  if (!session) throw new HttpError("Please log in to place an order", 401);
  const { items, address, paymentMethod } = await parseJson(req, checkoutSchema);

  const lines = await priceLines(items);
  const hasCustom = lines.some((l) => l.front || l.back);
  if (paymentMethod === "cod" && hasCustom)
    throw new HttpError("Cash on delivery isn't available for custom-printed pieces", 422);
  if (paymentMethod === "razorpay" && !razorpayEnabled() && !mockPayments())
    throw new HttpError("Online payments are not set up yet", 503);

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const order = await db.transaction(async (tx) => {
    const [o] = await tx
      .insert(orders)
      .values({ userId: session.sub, email: session.email, paymentMethod, subtotal, shipping, total, address })
      .returning();
    await tx.insert(orderItems).values(
      lines.map((l) => ({
        orderId: o.id,
        productId: l.product.id,
        productName: l.product.name,
        fit: l.product.fit,
        colorName: l.colorName,
        colorHex: l.colorHex,
        size: l.size,
        qty: l.qty,
        unitPrice: l.unitPrice,
        front: l.front,
        back: l.back,
      })),
    );
    return o;
  });

  if (paymentMethod === "cod") return ok({ orderId: order.id, mode: "cod" });

  if (mockPayments()) return ok({ orderId: order.id, mode: "mock", amount: total });

  const rzp = await createRazorpayOrder(total, `JA-${order.number}`);
  await db.update(orders).set({ razorpayOrderId: rzp.id }).where(eq(orders.id, order.id));
  return ok({
    orderId: order.id,
    mode: "razorpay",
    razorpay: { key: process.env.RAZORPAY_KEY_ID, orderId: rzp.id, amount: rzp.amount, currency: rzp.currency },
    prefill: { name: address.name, email: session.email, contact: address.phone },
  });
});
