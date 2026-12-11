import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { productSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const data = await parseJson(req, productSchema);
  const taken = await db.query.products.findFirst({ where: eq(products.slug, data.slug) });
  if (taken) throw new HttpError("That URL name (slug) is already used", 409);
  const [row] = await db.insert(products).values(data).returning();
  return ok({ product: row }, { status: 201 });
});
