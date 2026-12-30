import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/lib/store/cart";
import { PRODUCTS } from "@/lib/data/products";

function lineFor(productIndex: number, variantIndex = 0) {
  const product = PRODUCTS[productIndex];
  const variant = product.variants[variantIndex];
  return {
    sku: variant.sku,
    productId: product.id,
    variantId: variant.id,
    name: product.name,
    variantLabel: variant.label,
    priceCents: variant.priceCents,
    image: product.images[0].url,
  };
}

describe("cart store line identity", () => {
  beforeEach(() => useCartStore.setState({ lines: [], couponCode: null }));

  it("keeps two products of the same bag size as separate lines", () => {
    useCartStore.getState().addLine(lineFor(0));
    useCartStore.getState().addLine(lineFor(1));
    expect(useCartStore.getState().lines.map((l) => l.name)).toEqual([
      PRODUCTS[0].name,
      PRODUCTS[1].name,
    ]);
  });

  it("merges repeat adds of the same SKU", () => {
    useCartStore.getState().addLine(lineFor(0), 2);
    useCartStore.getState().addLine(lineFor(0), 1);
    expect(useCartStore.getState().lines).toHaveLength(1);
    expect(useCartStore.getState().lines[0].quantity).toBe(3);
  });

  it("removes only the targeted SKU", () => {
    useCartStore.getState().addLine(lineFor(0));
    useCartStore.getState().addLine(lineFor(1));
    useCartStore.getState().removeLine(PRODUCTS[0].variants[0].sku);
    expect(useCartStore.getState().lines.map((l) => l.name)).toEqual([PRODUCTS[1].name]);
  });
});
