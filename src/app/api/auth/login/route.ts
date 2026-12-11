import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { handle, HttpError, ok, parseJson } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";

export const POST = handle(async (req: Request) => {
  const { email, password } = await parseJson(req, loginSchema);
  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw new HttpError("Wrong email or password", 401);
  await setSessionCookie({ sub: user.id, name: user.name, email: user.email, role: user.role });
  return ok({ user: { name: user.name, email: user.email, role: user.role } });
});
