"use client";

import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useCartStore, type CartLine } from "@/lib/store/cart";
import { cartStockOf, useStockStore } from "@/lib/store/stock";

export function CartLineQuantity({ line }: { line: CartLine }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const stock = useStockStore((s) => cartStockOf(s.bySku, line.sku));

  return (
    <div>
      <QuantityStepper
        value={line.quantity}
        min={0}
        max={stock}
        onChange={(quantity) => setQuantity(line.sku, quantity)}
        item={`${line.name}, ${line.variantLabel}`}
      />
      {line.quantity > stock && (
        <p role="status" className="mt-1 text-xs text-danger">
          {stock > 0 ? `Only ${stock} left` : "Sold out — please remove"}
        </p>
      )}
    </div>
  );
}
