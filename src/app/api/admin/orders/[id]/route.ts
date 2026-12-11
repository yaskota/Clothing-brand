import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { orderStatusSchema } from "@/lib/validators";

export const PATCH = handle(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const { status } = await parseJson(req, orderStatusSchema);
  const [row] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
  if (!row) throw new HttpError("Order not found", 404);
  return ok({ order: row });
});
