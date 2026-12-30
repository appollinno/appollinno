import { create } from "zustand";
import type { ProductVariant } from "@/lib/types";

interface StockState {
  bySku: Record<string, number>;
  refresh: () => Promise<void>;
}

/** Live stock for prerendered pages. Checkout still enforces the real count. */
export const useStockStore = create<StockState>()((set) => ({
  bySku: {},
  refresh: async () => {
    try {
      const res = await fetch("/api/stock");
      if (res.ok) set({ bySku: (await res.json()).stock });
    } catch {
      // Keep the last known numbers.
    }
  },
}));

export function stockOf(bySku: Record<string, number>, variant: ProductVariant) {
  return bySku[variant.sku] ?? variant.stock;
}
