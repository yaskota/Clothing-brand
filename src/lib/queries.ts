import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { designs, orderItems, orders, products } from "@/db/schema";

export type ShopFilters = { section?: string; fit?: string; sort?: string };

export async function getProducts(f: ShopFilters = {}) {
  const where: SQL[] = [eq(products.active, true)];
  if (f.section === "men" || f.section === "women") where.push(eq(products.section, f.section));
  if (f.fit === "classic" || f.fit === "oversized" || f.fit === "crop" || f.fit === "baby") where.push(eq(products.fit, f.fit));
  const order =
    f.sort === "price-asc" ? asc(products.price) : f.sort === "price-desc" ? desc(products.price) : desc(products.createdAt);
  return db.select().from(products).where(and(...where)).orderBy(order);
}

export async function getFeatured() {
  return db
    .select()
    .from(products)
    .where(and(eq(products.active, true), eq(products.featured, true)))
    .orderBy(asc(products.createdAt))
    .limit(6);
}

export async function getProduct(slug: string) {
  return db.query.products.findFirst({ where: and(eq(products.slug, slug), eq(products.active, true)) });
}

export async function getDesigns() {
  return db.select().from(designs).where(eq(designs.active, true)).orderBy(asc(designs.createdAt));
}

export async function getNewArrivals(limit = 12) {
  return db.select().from(products).where(eq(products.active, true)).orderBy(desc(products.createdAt)).limit(limit);
}

/** Top sellers by units in paid orders; filled up with featured/newest products when sales are thin. */
export async function getBestsellers(section: "men" | "women", limit = 10) {
  const sold = await db
    .select({ id: orderItems.productId, units: sql<number>`sum(${orderItems.qty})`.mapWith(Number) })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(inArray(orders.status, ["paid", "printing", "shipped", "delivered"]))
    .groupBy(orderItems.productId);
  const units = new Map(sold.map((s) => [s.id, s.units]));
  const rows = await db
    .select()
    .from(products)
    .where(and(eq(products.active, true), eq(products.section, section)));
  return rows
    .sort((a, b) => (units.get(b.id) ?? 0) - (units.get(a.id) ?? 0) || Number(b.featured) - Number(a.featured))
    .slice(0, limit);
}
