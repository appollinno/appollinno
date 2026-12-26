import Image from "next/image";
import Link from "next/link";
import { RoastMeter } from "@/components/ui/RoastMeter";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

/** Featured lots as large editorial entries rather than another card grid:
 * alternating widths, with the tasting notes doing the selling. */
export function FeaturedCollection({ products }: { products: Product[] }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <div className="grid gap-5 md:grid-cols-12 md:items-end">
        <h2 className="font-display text-4xl leading-none tracking-tight-display md:col-span-7 md:text-6xl">
          This Season&apos;s Lots
        </h2>
        <p className="max-w-sm text-foreground-muted md:col-span-4 md:col-start-9">
          A rotating edit of our most distinctive single-origins and blends —
          chosen for flavour, limited by harvest.
        </p>
      </div>

      <div className="mt-12 grid gap-x-8 gap-y-16 md:mt-16 md:grid-cols-12">
        {products.map((product, i) => {
          const wide = i % 4 === 0 || i % 4 === 3;
          return (
            <Link
              key={product.id}
              href={`/shop/${product.slug}`}
              className={cn("reveal group block", wide ? "md:col-span-7" : "md:col-span-5")}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface md:aspect-auto md:h-[30rem]">
                <Image
                  src={product.images[0].url}
                  alt={product.images[0].alt}
                  fill
                  sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <p className="font-display text-2xl leading-tight underline-offset-4 group-hover:underline md:text-3xl">
                  {product.name}
                </p>
                <p className="data-figures shrink-0 font-display text-xl">
                  {formatPrice(product.variants[0].priceCents)}
                </p>
              </div>
              <p className="mt-2 text-foreground-muted">{product.tastingNotes.join(", ")}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4">
                <RoastMeter level={product.roastLevel} />
                <span className="text-sm text-foreground-muted">
                  {product.origin.region}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
