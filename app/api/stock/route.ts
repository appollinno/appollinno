import { connection, NextResponse } from "next/server";
import { listProducts } from "@/lib/catalog";
import { listInventory } from "@/lib/inventory";

/** Live stock and prices for everything on sale. Anything missing isn't. */
export async function GET() {
  await connection();
  const products = listProducts().filter((p) => !p.hidden);
  const onSale = new Set(products.flatMap((p) => p.variants.map((v) => v.sku)));
  return NextResponse.json({
    stock: Object.fromEntries(
      listInventory()
        .filter((row) => onSale.has(row.sku))
        .map((row) => [row.sku, row.stock])
    ),
    prices: Object.fromEntries(
      products.flatMap((p) => p.variants.map((v) => [v.sku, v.priceCents]))
    ),
  });
}
