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

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  couponCode: string | null;
  open: () => void;
  close: () => void;
  toggle: () => void;
  addLine: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  removeLine: (sku: string) => void;
  setQuantity: (sku: string, quantity: number) => void;
  applyCoupon: (code: string) => void;
  clearCoupon: () => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      couponCode: null,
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
      applyCoupon: (code) => set({ couponCode: code.toUpperCase() }),
      clearCoupon: () => set({ couponCode: null }),
      clear: () => set({ lines: [], couponCode: null }),
    }),
    {
      name: "appollo-cart",
      skipHydration: true,
      version: 1,
      partialize: ({ lines, couponCode }) => ({ lines, couponCode }),
      // Version 0 lines have no SKU and may already be wrongly merged.
      migrate: () => ({ lines: [], couponCode: null }),
    }
  )
);

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);
}

export const COUPONS: Record<string, number> = {
  WAKEUP10: 0.1,
  FIRSTBREW: 0.15,
};

export function cartDiscount(lines: CartLine[], couponCode: string | null) {
  if (!couponCode) return 0;
  const rate = COUPONS[couponCode];
  if (!rate) return 0;
  return Math.round(cartSubtotal(lines) * rate);
}
