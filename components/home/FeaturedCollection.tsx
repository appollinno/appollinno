import { ProductCard } from "@/components/shop/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Product } from "@/lib/types";

export function FeaturedCollection({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHeading
        eyebrow="Featured Collection"
        title="This Season's Lots"
        action={
          <p className="max-w-sm text-sm text-foreground-muted">
            A rotating edit of our most distinctive single-origins and blends —
            chosen for flavour, limited by harvest.
          </p>
        }
      />

      <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
