import { eq } from "drizzle-orm";
import { db } from "@/db";
import { designs } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { designSchema } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  const data = await parseJson(req, designSchema.partial());
  const [row] = await db.update(designs).set(data).where(eq(designs.id, id)).returning();
  if (!row) throw new HttpError("Design not found", 404);
  return ok({ design: row });
});

export const DELETE = handle(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  await db.update(designs).set({ active: false }).where(eq(designs.id, id));
  return ok({ ok: true });
});
