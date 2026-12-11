import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProduct() {
  return (
    <div>
      <h1 className="mb-6 font-display text-4xl font-bold tracking-tight">Add product</h1>
      <ProductForm />
    </div>
  );
}
