import { connection } from "next/server";
import { JsonLd } from "@/components/seo/JsonLd";
import { getStock } from "@/lib/inventory";
import type { Product } from "@/lib/types";

/** Rendered per request so search engines see live availability. */
export async function ProductJsonLd({ product }: { product: Product }) {
  await connection();
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        image: product.images.map((i) => i.url),
        brand: { "@type": "Brand", name: "Appollo Coffee Shop" },
        ...(product.reviewCount > 0 && {
          aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.rating,
          reviewCount: product.reviewCount,
          },
        }),
        offers: product.variants.map((v) => ({
          "@type": "Offer",
          name: v.label,
          sku: v.sku,
          price: (v.priceCents / 100).toFixed(2),
          priceCurrency: "USD",
          availability:
            getStock(v.sku, v.stock) > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        })),
      }}
    />
  );
}
