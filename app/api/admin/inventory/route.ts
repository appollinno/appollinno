import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { listInventory, adjustStock } from "@/lib/inventory";
import { findBySku } from "@/lib/data/products";
import { readJsonObject } from "@/lib/validation";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ inventory: listInventory() });
}

export async function PATCH(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await readJsonObject(request);
  const sku = body?.sku;
  const delta = body?.delta;
  if (typeof sku !== "string" || !Number.isInteger(delta)) {
    return NextResponse.json({ error: "sku and delta are required" }, { status: 400 });
  }

  const variant = findBySku(sku)?.variant;
  if (!variant) return NextResponse.json({ error: "Variant not found" }, { status: 404 });

  const stock = adjustStock(variant.sku, variant.stock, delta as number);
  return NextResponse.json({ sku: variant.sku, stock });
}
