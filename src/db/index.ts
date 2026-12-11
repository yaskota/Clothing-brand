import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pool?: Pool; db?: NodePgDatabase<typeof schema> };

function createDb() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const pool = globalForDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;
  return drizzle(pool, { schema });
}

/** Lazily created so `next build` works without a database connection. */
export const db = new Proxy({} as NodePgDatabase<typeof schema>, {
  get(_t, prop) {
    globalForDb.db ??= createDb();
    return Reflect.get(globalForDb.db, prop);
  },
});

export { schema };
