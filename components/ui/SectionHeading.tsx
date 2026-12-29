"use client";

import { motion, useReducedMotion } from "framer-motion";
import { DURATION, EASE_OUT, OFFSET, VIEWPORT } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** "inverse" for bands that stay dark in both themes. */
  tone?: "default" | "inverse";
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
  tone = "default",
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
        "flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between",
        tone === "inverse" ? "border-cream/15" : "border-border",
        align === "center" && "items-center text-center md:items-center",
        className
      )}
    >
      <div className={align === "center" ? "mx-auto max-w-2xl" : undefined}>
        <p className={cn("type-eyebrow", tone === "inverse" ? "text-caramel" : "text-accent")}>
          {eyebrow}
        </p>
        <h2 className="mt-2 type-section">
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
