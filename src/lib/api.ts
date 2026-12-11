import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { CartError } from "./pricing";

export const ok = (data: unknown, init?: ResponseInit) => NextResponse.json(data, init);
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function parseJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const body = await req.json().catch(() => {
    throw new HttpError("Invalid JSON body", 400);
  });
  return schema.parse(body);
}

export class HttpError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Wraps a route handler and turns known errors into clean JSON responses. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (e) {
      if (e instanceof ZodError) return fail(e.issues[0]?.message ?? "Invalid input", 422);
      if (e instanceof HttpError) return fail(e.message, e.status);
      if (e instanceof CartError) return fail(e.message, 409);
      console.error(e);
      return fail("Something went wrong. Please try again.", 500);
    }
  };
}
