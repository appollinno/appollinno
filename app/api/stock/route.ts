import { connection, NextResponse } from "next/server";
import { listInventory } from "@/lib/inventory";

export async function GET() {
  await connection();
  return NextResponse.json({
    stock: Object.fromEntries(listInventory().map((row) => [row.sku, row.stock])),
  });
}
