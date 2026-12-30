import { create } from "zustand";
import { useCartStore } from "@/lib/store/cart";
import type { ProductVariant } from "@/lib/types";

interface StockState {
  /** Null until the first answer arrives. */
  bySku: Record<string, number> | null;
  refresh: () => Promise<void>;
}

/** Live stock for prerendered pages, and current prices for the cart. Checkout
 * still enforces both. */
export const useStockStore = create<StockState>()((set) => ({
  bySku: null,
  refresh: async () => {
    try {
      const res = await fetch("/api/stock");
      if (!res.ok) return;
      const { stock, prices } = await res.json();
      set({ bySku: stock });
      useCartStore.getState().syncPrices(prices);
    } catch {
      // Keep the last known numbers.
    }
  },
}));

export function stockOf(bySku: StockState["bySku"], variant: ProductVariant) {
  return bySku ? (bySku[variant.sku] ?? 0) : variant.stock;
}

/** Stock for something in the cart, which may have left the shop since. */
export function cartStockOf(bySku: StockState["bySku"], sku: string) {
  return bySku ? (bySku[sku] ?? 0) : Infinity;
}
