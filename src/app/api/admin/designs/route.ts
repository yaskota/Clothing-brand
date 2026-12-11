import { db } from "@/db";
import { designs } from "@/db/schema";
import { handle, ok, parseJson } from "@/lib/api";
import { designSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const data = await parseJson(req, designSchema);
  const [row] = await db.insert(designs).values(data).returning();
  return ok({ design: row }, { status: 201 });
});
