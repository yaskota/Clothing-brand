import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { handle, ok } from "@/lib/api";

/** Public: current details for products in the bag / wishlist. */
export const GET = handle(async (req: Request) => {
  const ids = new URL(req.url).searchParams.get("ids")?.split(",").filter(Boolean).slice(0, 50) ?? [];
  if (!ids.length) return ok({ products: [] });
  const rows = await db
    .select()
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.active, true)));
  return ok({ products: rows });
});
