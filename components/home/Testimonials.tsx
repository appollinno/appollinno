import { Stars } from "@/components/ui/Stars";
import type { Testimonial } from "@/lib/types";

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const [lead, ...rest] = testimonials;
  if (!lead) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <h2 className="font-display text-2xl tracking-tight-display text-accent">
        Loved, Cup After Cup
      </h2>

      <figure className="reveal mt-8">
        <blockquote className="max-w-5xl text-pretty font-display text-3xl leading-[1.12] tracking-tight-display md:text-6xl">
          &ldquo;{lead.quote}&rdquo;
        </blockquote>
        <Attribution testimonial={lead} />
      </figure>

      <div className="mt-20 grid gap-10 border-t border-border pt-10 md:grid-cols-3">
        {rest.map((t) => (
          <figure key={t.id} className="flex flex-col">
            <blockquote className="flex-1 leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
            <Attribution testimonial={t} />
          </figure>
        ))}
      </div>
    </section>
  );
}

function Attribution({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figcaption className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <Stars rating={testimonial.rating} />
      <span>
        <span className="font-semibold">{testimonial.author}</span>
        <span className="text-foreground-muted">, {testimonial.location}</span>
      </span>
    </figcaption>
  );
}
