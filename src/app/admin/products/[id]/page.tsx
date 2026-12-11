import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { products } from "@/db/schema";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const product = await db.query.products.findFirst({ where: eq(products.id, id) });
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-6 font-display text-4xl font-bold tracking-tight">Edit {product.name}</h1>
      <ProductForm product={product} />
    </div>
  );
}
