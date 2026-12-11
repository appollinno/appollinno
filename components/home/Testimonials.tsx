"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DURATION, EASE_OUT, OFFSET, STAGGER, VIEWPORT } from "@/lib/motion";
import type { Testimonial } from "@/lib/types";

export function Testimonials({ testimonials }: { testimonials: Testimonial[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
      <SectionHeading eyebrow="From Our Customers" title="Loved, Cup After Cup" align="center" />

      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {testimonials.map((t, i) => (
          <motion.figure
            key={t.id}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : DURATION.fast,
              delay: prefersReducedMotion ? 0 : i * STAGGER,
              ease: EASE_OUT,
            }}
            className="flex flex-col border border-border p-6"
          >
            <div className="flex gap-1 text-caramel" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  size={14}
                  className={idx < t.rating ? "fill-caramel" : "fill-transparent"}
                />
              ))}
            </div>
            <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-foreground">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-sm font-semibold">
              {t.author}
              <span className="block text-xs font-normal text-foreground-muted">
                {t.location}
              </span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
