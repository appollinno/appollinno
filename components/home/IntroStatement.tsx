"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { DURATION, EASE_OUT, OFFSET, STAGGER, VIEWPORT } from "@/lib/motion";

const STATS = [
  { value: "12", label: "Origin Countries" },
  { value: "2019", label: "Roasting Since" },
  { value: "48hr", label: "Roast-to-Ship" },
  { value: "100%", label: "Direct Trade Lots" },
];

export function IntroStatement() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Container as="section" size="4xl" className="py-section text-center">
      <motion.p
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: prefersReducedMotion ? 0 : DURATION.base, ease: EASE_OUT }}
        className="font-display text-2xl leading-snug tracking-tight-display md:text-4xl"
      >
        Appollo exists for the ten minutes a day that are entirely yours —
        the kettle warming, the grinder humming, the first sip that actually
        wakes you up. We obsess over sourcing and roasting so that moment is
        worth protecting.
      </motion.p>

      <dl className="mt-14 grid grid-cols-2 gap-8 border-t border-border pt-10 sm:grid-cols-4">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{
              duration: prefersReducedMotion ? 0 : DURATION.fast,
              delay: prefersReducedMotion ? 0 : STAGGER + i * STAGGER,
              ease: EASE_OUT,
            }}
          >
            <dd className="font-display text-3xl text-primary md:text-4xl">
              {stat.value}
            </dd>
            <dt className="mt-1 text-xs uppercase tracking-wide text-foreground-muted">
              {stat.label}
            </dt>
          </motion.div>
        ))}
      </dl>
    </Container>
  );
}
