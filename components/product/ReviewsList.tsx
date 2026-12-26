import { Stars } from "@/components/ui/Stars";
import { formatDate } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ReviewsList({ product }: { product: Product }) {
  return (
    <section id="reviews" className="grid scroll-mt-24 gap-10 border-t border-border py-20 md:grid-cols-12">
      <div className="md:col-span-4">
        <h2 className="font-display text-3xl tracking-tight-display">Customer Reviews</h2>
        <p className="data-figures mt-6 font-display text-7xl leading-none">
          {product.rating.toFixed(1)}
        </p>
        <Stars rating={product.rating} size={16} className="mt-4" />
        <p className="mt-2 text-sm text-foreground-muted">{product.reviewCount} reviews</p>
      </div>

      <ul className="md:col-span-7 md:col-start-6">
        {product.reviews.map((review) => (
          <li key={review.id} className="border-b border-border py-7 first:pt-0 last:border-b-0">
            <Stars rating={review.rating} />
            <h3 className="mt-3 font-display text-2xl leading-tight">{review.title}</h3>
            <p className="mt-2 leading-relaxed">{review.body}</p>
            <p className="mt-3 text-sm text-foreground-muted">
              {review.author}, {formatDate(review.date, "short")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
