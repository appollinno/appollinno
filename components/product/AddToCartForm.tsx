"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/lib/store/cart";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function AddToCartForm({ product }: { product: Product }) {
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const addLine = useCartStore((s) => s.addLine);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const outOfStock = variant.stock <= 0;

  return (
    <div>
      <fieldset>
        <legend className="text-sm font-semibold">
          Weight
        </legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {product.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === variantId}
              onClick={() => setVariantId(v.id)}
              disabled={v.stock <= 0}
              className={`min-h-12 border px-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                v.id === variantId
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-foreground/60 text-foreground hover:border-foreground"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center gap-4">
        <p className="data-figures font-display text-4xl">{formatPrice(variant.priceCents)}</p>
        {variant.stock > 0 && variant.stock <= 15 && (
          <span className="text-sm text-accent">Only {variant.stock} left</span>
        )}
        {outOfStock && <span className="text-sm text-foreground-muted">Out of stock</span>}
      </div>

      <div className="mt-6 flex items-stretch gap-3">
        <div className="flex items-center border border-foreground/60">
          <button
            type="button"
            aria-label="Decrease quantity"
            className="flex h-12 w-11 items-center justify-center hover:bg-surface"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus size={14} />
          </button>
          <span className="data-figures min-w-8 text-center">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            className="flex h-12 w-11 items-center justify-center hover:bg-surface"
            onClick={() => setQuantity((q) => Math.min(variant.stock, q + 1))}
          >
            <Plus size={14} />
          </button>
        </div>

        <Button
          type="button"
          disabled={outOfStock}
          className="flex-1"
          onClick={() =>
            addLine(
              {
                productId: product.id,
                variantId: variant.id,
                name: product.name,
                variantLabel: variant.label,
                priceCents: variant.priceCents,
                image: product.images[0].url,
              },
              quantity
            )
          }
        >
          {outOfStock ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </div>
  );
}
