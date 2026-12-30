"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { AmbientFilm } from "@/components/motion/AmbientFilm";
import { Container } from "@/components/ui/Container";
import { DURATION, EASE_OUT, OFFSET, STAGGER, VIEWPORT } from "@/lib/motion";
import { SectionHeading } from "@/components/ui/SectionHeading";

interface Step {
  title: string;
  description: string;
  image: { url: string; alt: string };
}

export function BrewingExperience({ steps }: { steps: Step[] }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="on-dark bg-charcoal py-section text-cream">
      <Container>
        <SectionHeading
          tone="inverse"
          eyebrow="The Ritual"
          title="The Brewing Experience"
          action={
            <Link
              href="/journal?category=Brewing+Guides"
              className="border-b border-cream pb-1 type-label"
            >
              All Brewing Guides
            </Link>
          }
        />

        <AmbientFilm
          name="/videos/pour"
          label="Hot water pours over ground coffee in a filter, and a glass below slowly fills with dark coffee."
          className="mt-14 aspect-[4/3] ring-1 ring-cream/15 md:aspect-[21/9]"
        />

        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.md }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{
                duration: prefersReducedMotion ? 0 : DURATION.base,
                delay: prefersReducedMotion ? 0 : i * STAGGER * 2,
                ease: EASE_OUT,
              }}
            >
              <div className="relative aspect-square overflow-hidden ring-1 ring-cream/15">
                <Image
                  src={step.image.url}
                  alt={step.image.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center bg-caramel font-display text-sm text-charcoal">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl">{step.title}</h3>
              <p className="mt-2 text-sm text-cream/70">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
