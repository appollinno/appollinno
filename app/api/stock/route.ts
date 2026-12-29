import { NextResponse, type NextRequest } from "next/server";
import { getProductBySlug } from "@/lib/data/products";
import { getStock } from "@/lib/inventory";

export async function GET(request: NextRequest) {
  const product = getProductBySlug(request.nextUrl.searchParams.get("product") ?? "");
  if (!product) return NextResponse.json({ error: "Unknown product" }, { status: 404 });

  return NextResponse.json({
    stock: Object.fromEntries(product.variants.map((v) => [v.sku, getStock(v.sku, v.stock)])),
  });
}
