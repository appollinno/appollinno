import { NextResponse } from "next/server";
import { findUsableCoupon } from "@/lib/catalog";
import { cleanText, readJsonObject } from "@/lib/validation";

/** Checks one code. The list of codes is never sent to the browser. */
export async function POST(request: Request) {
  const code = cleanText((await readJsonObject(request))?.code, 40);
  const coupon = code && findUsableCoupon(code);
  if (!coupon) return NextResponse.json({ error: "That code isn't valid." }, { status: 404 });
  return NextResponse.json({ code: coupon.code, rate: coupon.percent / 100 });
}
