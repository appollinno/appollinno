import { saveFromAdmin } from "@/lib/admin-api";
import { saveCoupon } from "@/lib/catalog";
import { parseCoupon } from "@/lib/catalog-input";

/** Adds a coupon, or replaces the one with the same code. */
export async function PUT(request: Request) {
  return saveFromAdmin(request, parseCoupon, saveCoupon);
}
