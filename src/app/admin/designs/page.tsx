import { desc } from "drizzle-orm";
import { db } from "@/db";
import { designs } from "@/db/schema";
import { DesignManager } from "@/components/admin/DesignManager";

export default async function AdminDesigns() {
  const rows = await db.select().from(designs).orderBy(desc(designs.createdAt));
  return (
    <div>
      <h1 className="mb-6 font-display text-4xl font-bold tracking-tight">Designs</h1>
      <DesignManager designs={rows} />
    </div>
  );
}
