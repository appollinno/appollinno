"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { BeanField, type Bean } from "@/components/motion/BeanField";
import { DURATION, EASE_OUT, OFFSET, STAGGER } from "@/lib/motion";

// Kept to the right of the copy, and above it on phones.
const BEANS: Bean[] = [
  { x: 64, y: 25, size: 92, rotate: -20, depth: 0.45 },
  { x: 86, y: 18, size: 58, rotate: 70, depth: 0.25 },
  { x: 73, y: 47, size: 190, rotate: 12, depth: 0.85, desktopOnly: true },
  { x: 91, y: 58, size: 124, rotate: -75, depth: 0.6, desktopOnly: true },
  { x: 57, y: 72, size: 66, rotate: 130, depth: 0.35, desktopOnly: true },
  { x: 82, y: 84, size: 150, rotate: 200, depth: 1, desktopOnly: true },
  { x: 28, y: 18, size: 112, rotate: 160, depth: 0.7 },
];

interface HeroProps {
  image: { url: string; alt: string };
}

export function Hero({ image }: HeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [0, 110]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0.45, 0.75]);

  return (
    <section ref={ref} className="relative h-[100vh] min-h-[640px] overflow-hidden bg-charcoal">
      <motion.div style={{ y }} className="absolute inset-0 h-[120%]">
        <Image
          src={image.url}
          alt={image.alt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <motion.div
        style={{ opacity: overlayOpacity }}
        className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/30 to-charcoal"
        aria-hidden="true"
      />
      {/* Keeps the copy and navigation legible over bright areas of the photo. */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/60 to-charcoal/50 md:to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-charcoal/80 to-transparent"
        aria-hidden="true"
      />

      <BeanField beans={BEANS} progress={scrollYProgress} />

      <Container className="relative z-10 flex h-full flex-col items-start justify-end pb-20 md:pb-28">
        <motion.p
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.fast, delay: STAGGER, ease: EASE_OUT }}
          className="mb-4 type-eyebrow text-cream"
        >
          Specialty Coffee, Roasted With Purpose
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.md }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.base, delay: STAGGER * 2, ease: EASE_OUT }}
          className="font-display text-[14vw] leading-[0.9] tracking-tight-display text-cream sm:text-[11vw] md:text-[8vw] lg:text-[7rem]"
        >
          Wake Up
          <br />
          The Beans
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.fast, delay: STAGGER * 3, ease: EASE_OUT }}
          className="mt-6 max-w-md text-base text-cream/80 md:text-lg"
        >
          Single-origin lots, sourced directly from the farms that grow them,
          roasted in small batches, and shipped within days of roasting.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.fast, delay: STAGGER * 4, ease: EASE_OUT }}
          className="mt-8 flex flex-wrap gap-4"
        >
          <Button href="/shop" variant="accent" size="lg">
            Shop Coffee
          </Button>
          <Button href="/our-story" variant="inverse" size="lg">
            Our Story
          </Button>
        </motion.div>
      </Container>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: STAGGER * 6, duration: DURATION.base, ease: EASE_OUT }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-cream/70"
        aria-hidden="true"
      >
        <motion.div
          animate={prefersReducedMotion ? {} : { y: [0, 8, 0] }}
          transition={{ repeat: 2, duration: 1.4, ease: "easeInOut" }}
        >
          <ChevronDown size={24} />
        </motion.div>
      </motion.div>
    </section>
  );
}
