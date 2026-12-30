"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { BeanField, type Bean } from "@/components/motion/BeanField";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { Container } from "@/components/ui/Container";
import { DURATION, EASE_OUT, OFFSET, VIEWPORT } from "@/lib/motion";

const BEANS: Bean[] = [
  { x: 44, y: 14, size: 78, rotate: 24, depth: 0.5, desktopOnly: true },
  { x: 6, y: 90, size: 54, rotate: -60, depth: 0.3, desktopOnly: true },
  { x: 38, y: 92, size: 104, rotate: 150, depth: 0.8, desktopOnly: true },
];

interface CraftsmanshipStoryProps {
  image: { url: string; alt: string };
}

export function CraftsmanshipStory({ image }: CraftsmanshipStoryProps) {
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <Container as="section" className="relative py-section">
      <BeanField beans={BEANS} progress={scrollYProgress} />
      <div ref={ref} className="relative grid gap-10 md:grid-cols-2 md:items-center md:gap-16">
        <motion.div
          initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -OFFSET.lg }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: prefersReducedMotion ? 0 : DURATION.slow, ease: EASE_OUT }}
          className="relative order-2 md:order-1"
        >
          <p className="type-eyebrow text-accent">
            Craftsmanship
          </p>
          <h2 className="mt-2 type-section">
            Roasted in small batches, never rushed
          </h2>
          <p className="mt-6 max-w-lg text-foreground-muted">
            Every lot we roast is profiled individually — charge temperature,
            airflow, and drop point tuned to that specific origin&apos;s density
            and moisture. We roast in batches under 12kg, several times a
            week, so what ships is never more than a few days off the drum.
          </p>
          <p className="mt-4 max-w-lg text-foreground-muted">
            It&apos;s slower, and more expensive, than roasting in bulk. We
            think the cup is worth it.
          </p>
          <Link
            href="/our-story"
            className="mt-6 inline-block border-b border-foreground pb-1 type-label"
          >
            Read our full story
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={VIEWPORT}
          transition={{ duration: prefersReducedMotion ? 0 : DURATION.slow, ease: EASE_OUT }}
          className="order-1 md:order-2"
        >
          <ParallaxImage
            image={image}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="aspect-[4/5]"
          />
        </motion.div>
      </div>
    </Container>
  );
}
