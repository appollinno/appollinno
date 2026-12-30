"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useCartStore } from "@/lib/store/cart";
import { stockOf, useStockStore } from "@/lib/store/stock";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function AddToCartForm({ product }: { product: Product }) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [requested, setRequested] = useState(1);
  const addLine = useCartStore((s) => s.addLine);
  const bySku = useStockStore((s) => s.bySku);

  const variant =
    product.variants.find((v) => v.id === chosenId) ??
    product.variants.find((v) => stockOf(bySku, v) > 0) ??
    product.variants[0];
  const inCart = useCartStore((s) => s.lines.find((l) => l.sku === variant.sku)?.quantity ?? 0);

  const stock = stockOf(bySku, variant);
  const available = Math.max(0, stock - inCart);
  const quantity = Math.min(requested, Math.max(1, available));

  return (
    <div>
      <fieldset>
        <legend className="type-label text-foreground-muted">Weight</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === variant.id}
              onClick={() => setChosenId(v.id)}
              disabled={stockOf(bySku, v) <= 0}
              className={`border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                v.id === variant.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-control text-foreground hover:border-foreground"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center gap-4">
        <p className="font-display text-3xl">{formatPrice(variant.priceCents)}</p>
        {stock > 0 && stock <= 15 && (
          <span className="text-sm text-accent">Only {stock} left</span>
        )}
        {stock <= 0 && <span className="text-sm text-foreground-muted">Out of stock</span>}
      </div>

      <div className="mt-6 flex items-center gap-4">
        <QuantityStepper
          size="md"
          value={quantity}
          max={available}
          onChange={setRequested}
          item={`${product.name}, ${variant.label}`}
        />
        <Button
          type="button"
          disabled={available === 0}
          className="flex-1"
          onClick={() => {
            addLine(
              {
                sku: variant.sku,
                productId: product.id,
                variantId: variant.id,
                name: product.name,
                variantLabel: variant.label,
                priceCents: variant.priceCents,
                image: product.images[0].url,
              },
              quantity
            );
            setRequested(1);
          }}
        >
          {stock <= 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
      {stock > 0 && available === 0 && (
        <p role="status" className="mt-3 text-sm text-foreground-muted">
          All {stock} we have left are already in your cart.
        </p>
      )}
    </div>
  );
}
