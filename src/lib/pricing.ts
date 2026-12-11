import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { designs, products, type Design, type PrintChoice, type Product } from "@/db/schema";
import { PLACEMENTS, type Placement, type Side } from "./garments";
import { TEXT_PRICE } from "./money";
import type { CartLineInput } from "./validators";


export type PricedLine = {
  product: Product;
  colorName: string;
  colorHex: string;
  size: string;
  qty: number;
  unitPrice: number;
  front: PrintChoice | null;
  back: PrintChoice | null;
};

export class CartError extends Error {}

/** Re-prices cart lines from the database so the client can never set its own prices. */
export async function priceLines(lines: CartLineInput[]): Promise<PricedLine[]> {
  const productIds = [...new Set(lines.map((l) => l.productId))];
  const designIds = [
    ...new Set(lines.flatMap((l) => [l.front?.designId, l.back?.designId]).filter((x): x is string => Boolean(x))),
  ];
  const [prodRows, designRows] = await Promise.all([
    db.select().from(products).where(and(inArray(products.id, productIds), eq(products.active, true))),
    designIds.length
      ? db.select().from(designs).where(and(inArray(designs.id, designIds), eq(designs.active, true)))
      : Promise.resolve([] as Design[]),
  ]);
  const productById = new Map(prodRows.map((p) => [p.id, p]));
  const designById = new Map(designRows.map((d) => [d.id, d]));

  return lines.map((line) => {
    const product = productById.get(line.productId);
    if (!product) throw new CartError("A product in your bag is no longer available");
    const color = product.colors.find((c) => c.name === line.colorName);
    if (!color) throw new CartError(`${product.name}: colour not available`);
    if (!product.sizes.includes(line.size)) throw new CartError(`${product.name}: size not available`);
    if ((line.front || line.back) && !product.customizable)
      throw new CartError(`${product.name} can't be customized`);

    let unitPrice = product.price;
    const side = (choice: CartLineInput["front"], expected: Side): PrintChoice | null => {
      if (!choice) return null;
      const placement = choice.placement as Placement;
      if (PLACEMENTS[placement].side !== expected) throw new CartError("Print placement doesn't match the side");
      let design: Design | undefined;
      if (choice.designId) {
        design = designById.get(choice.designId);
        if (!design) throw new CartError("A design in your bag is no longer available");
        unitPrice += design.price;
      }
      const text = choice.text?.trim() || null;
      if (text) unitPrice += TEXT_PRICE;
      return {
        designId: design?.id ?? null,
        designName: design?.name ?? null,
        imageUrl: design?.imageUrl ?? null,
        placement,
        text,
      };
    };
    const front = side(line.front, "front");
    const back = side(line.back, "back");
    return { product, colorName: color.name, colorHex: color.hex, size: line.size, qty: line.qty, unitPrice, front, back };
  });
}
