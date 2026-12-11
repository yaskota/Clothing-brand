import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { productSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const data = await parseJson(req, productSchema.partial());
  if (data.slug) {
    const taken = await db.query.products.findFirst({ where: and(eq(products.slug, data.slug), ne(products.id, id)) });
    if (taken) throw new HttpError("That URL name (slug) is already used", 409);
  }
  const [row] = await db.update(products).set(data).where(eq(products.id, id)).returning();
  if (!row) throw new HttpError("Product not found", 404);
  return ok({ product: row });
});

/** Products in past orders are kept for history, so "delete" hides them. */
export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  await db.update(products).set({ active: false }).where(eq(products.id, id));
  return ok({ ok: true });
});
