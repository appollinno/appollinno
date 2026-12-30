"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface ParallaxImageProps {
  image: { url: string; alt: string };
  sizes: string;
  /** Sets the frame's shape, e.g. "aspect-[4/5]". */
  className?: string;
  priority?: boolean;
}

/** A framed photo that drifts slightly slower than the page. */
export function ParallaxImage({ image, sizes, className, priority = false }: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ["0%", "0%"] : ["-6%", "6%"]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-surface ring-1 ring-border", className)}>
      {/* 8% taller at each end, so the drift never uncovers the frame. */}
      <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-[8%]">
        <Image
          src={image.url}
          alt={image.alt}
          fill
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          sizes={sizes}
          className="object-cover"
        />
      </motion.div>
    </div>
  );
}
