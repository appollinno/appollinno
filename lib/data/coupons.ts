import type { Coupon } from "@/lib/types";

export const DEFAULT_COUPONS: Coupon[] = [
  { code: "WAKEUP10", percent: 10, active: true, expiresOn: null },
  { code: "FIRSTBREW", percent: 15, active: true, expiresOn: null },
];
