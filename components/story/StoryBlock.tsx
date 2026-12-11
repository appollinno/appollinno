"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_OUT, OFFSET, VIEWPORT } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface StoryBlockProps {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  image: { url: string; alt: string };
  reverse?: boolean;
  /** Set on the first block on a page — it's likely above the fold and
   * Next.js flags it as a probable LCP element without this. */
  priority?: boolean;
}

export function StoryBlock({
  eyebrow,
  title,
  paragraphs,
  image,
  reverse,
  priority = false,
}: StoryBlockProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="grid gap-10 py-16 md:grid-cols-2 md:items-center md:gap-16">
      <motion.div
        initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: prefersReducedMotion ? 0 : DURATION.slow, ease: EASE_OUT }}
        className={cn(
          "relative aspect-[4/5] overflow-hidden ring-1 ring-border",
          reverse ? "md:order-2" : "md:order-1"
        )}
      >
        <Image
          src={image.url}
          alt={image.alt}
          fill
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: prefersReducedMotion ? 0 : reverse ? OFFSET.md : -OFFSET.md }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: prefersReducedMotion ? 0 : DURATION.base, ease: EASE_OUT }}
        className={reverse ? "md:order-1" : "md:order-2"}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl tracking-tight-display md:text-4xl">
          {title}
        </h2>
        <div className="mt-5 space-y-4 text-foreground-muted">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
