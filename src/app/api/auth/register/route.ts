import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const { name, email, password } = await parseJson(req, registerSchema);
  const exists = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (exists) throw new HttpError("An account with this email already exists", 409);
  const [user] = await db
    .insert(users)
    .values({ name, email, passwordHash: await bcrypt.hash(password, 10) })
    .returning();
  await setSessionCookie({ sub: user.id, name: user.name, email: user.email, role: user.role });
  return ok({ user: { name: user.name, email: user.email, role: user.role } }, { status: 201 });
});
