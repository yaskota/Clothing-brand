import { getSession } from "@/lib/auth";
import { ok } from "@/lib/api";

export async function GET() {
  const s = await getSession();
  return ok({ user: s ? { name: s.name, email: s.email, role: s.role } : null });
}
