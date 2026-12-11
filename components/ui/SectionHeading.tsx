"use client";

import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_OUT, OFFSET, VIEWPORT } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** Optional trailing slot (e.g. a link or control) placed beside the
   * title on wide screens — keeps the eyebrow/title/rule pattern
   * identical across sections instead of each one improvising a header. */
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
  className,
}: SectionHeadingProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : OFFSET.sm }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: prefersReducedMotion ? 0 : DURATION.fast, ease: EASE_OUT }}
      className={cn(
        "flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:items-center",
        className
      )}
    >
      <div className={align === "center" ? "mx-auto max-w-2xl" : undefined}>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          {eyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl tracking-tight-display md:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-md text-sm text-foreground-muted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}
