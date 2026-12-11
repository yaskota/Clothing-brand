import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

export { STATUS_LABEL, STATUS_STYLE } from "./order-status";

export async function getOrderForUser(id: string, userId: string, isAdmin = false) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return undefined;
  return db.query.orders.findFirst({
    where: isAdmin ? eq(orders.id, id) : and(eq(orders.id, id), eq(orders.userId, userId)),
    with: { items: true },
  });
}

export async function getUserOrders(userId: string) {
  return db.query.orders.findMany({ where: eq(orders.userId, userId), with: { items: true }, orderBy: desc(orders.createdAt) });
}
