import { cookies } from "next/headers";
import { MAX_AGE, SESSION_COOKIE, signSession, verifySession, type Session } from "./session";

export { SESSION_COOKIE, verifySession, type Session };


export async function getSession() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(session: Session) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function requireAdmin() {
  const s = await getSession();
  return s?.role === "admin" ? s : null;
}
