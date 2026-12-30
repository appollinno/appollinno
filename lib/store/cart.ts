import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  /** Line identity. Variant ids ("250g") repeat across products; SKUs don't. */
  sku: string;
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  priceCents: number;
  image: string;
  quantity: number;
}

export interface AppliedCoupon {
  code: string;
  /** 0.1 for 10% off. Checked by the server, again at checkout. */
  rate: number;
}

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  coupon: AppliedCoupon | null;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addLine: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  removeLine: (sku: string) => void;
  setQuantity: (sku: string, quantity: number) => void;
  applyCoupon: (coupon: AppliedCoupon) => void;
  clearCoupon: () => void;
  clear: () => void;
  syncPrices: (prices: Record<string, number>) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      coupon: null,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set({ isOpen: !get().isOpen }),
      addLine: (line, quantity = 1) => {
        const lines = get().lines;
        const exists = lines.some((l) => l.sku === line.sku);
        set({
          lines: exists
            ? lines.map((l) =>
                l.sku === line.sku ? { ...l, quantity: l.quantity + quantity } : l
              )
            : [...lines, { ...line, quantity }],
          isOpen: true,
        });
      },
      removeLine: (sku) => set({ lines: get().lines.filter((l) => l.sku !== sku) }),
      setQuantity: (sku, quantity) =>
        set({
          lines: get()
            .lines.map((l) => (l.sku === sku ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0),
        }),
      applyCoupon: (coupon) => set({ coupon }),
      clearCoupon: () => set({ coupon: null }),
      clear: () => set({ lines: [], coupon: null }),
      syncPrices: (prices) => {
        const lines = get().lines;
        const changed = lines.some((l) => (prices[l.sku] ?? l.priceCents) !== l.priceCents);
        if (!changed) return;
        set({ lines: lines.map((l) => ({ ...l, priceCents: prices[l.sku] ?? l.priceCents })) });
      },
    }),
    {
      name: "appollo-cart",
      skipHydration: true,
      version: 2,
      partialize: ({ lines, coupon }) => ({ lines, coupon }),
      // Version 0 lines have no SKU and may already be wrongly merged. Version 1
      // stored only a coupon's code, so it has to be entered again.
      migrate: (saved, version) => ({
        lines: version === 0 ? [] : (saved as { lines: CartLine[] }).lines,
        coupon: null,
      }),
    }
  )
);

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);
}

export function cartDiscount(lines: CartLine[], coupon: AppliedCoupon | null) {
  return coupon ? Math.round(cartSubtotal(lines) * coupon.rate) : 0;
}
