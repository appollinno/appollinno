import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { deleteCoupon } from "@/lib/catalog";

export async function DELETE(_: Request, { params }: { params: Promise<{ code: string }> }) {
  if (!(await getCurrentAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  deleteCoupon((await params).code);
  return NextResponse.json({ ok: true });
}
