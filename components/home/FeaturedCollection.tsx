import { ProductCard } from "@/components/shop/ProductCard";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function FeaturedCollection({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="micro-label text-accent">Featured Collection</p>
          <h2 className="mt-3 font-display text-4xl tracking-tight-display md:text-5xl">
            This Season&apos;s Lots
          </h2>
        </div>
        <div className="max-w-sm md:text-right">
          <p className="text-sm text-foreground-muted">
            A rotating edit of our most distinctive single-origins and blends —
            chosen for flavour, limited by harvest.
          </p>
          <p className="micro-label data-figures mt-3 text-foreground-muted">
            {products.length} Lots Available
          </p>
        </div>
      </div>

      {/* Track count follows the number of lots. A fixed 4-up left half the
          row empty whenever the season has two featured lots, which read as
          a broken grid rather than an edit. Static class strings: Tailwind
          cannot see interpolated ones. */}
      <div
        className={cn(
          "mt-12 grid grid-cols-2 gap-6",
          products.length <= 2
            ? "max-w-3xl"
            : products.length === 3
              ? "sm:grid-cols-3"
              : "sm:grid-cols-3 md:grid-cols-4"
        )}
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
