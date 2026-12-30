"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useStockStore } from "@/lib/store/stock";

/** Fetches live stock and prices on every page change. */
export function StockRefresher() {
  return (
    <Suspense fallback={null}>
      <Refresh />
    </Suspense>
  );
}

function Refresh() {
  const pathname = usePathname();
  const refresh = useStockStore((s) => s.refresh);
  useEffect(() => void refresh(), [pathname, refresh]);
  return null;
}
