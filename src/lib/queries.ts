import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { designs, products } from "@/db/schema";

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
