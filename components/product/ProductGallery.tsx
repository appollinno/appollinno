"use client";

import { useState, ViewTransition } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { DURATION, EASE_OUT } from "@/lib/motion";

interface ProductGalleryProps {
  images: { url: string; alt: string }[];
  slug: string;
}

export function ProductGallery({ images, slug }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div>
      <ViewTransition name={`product-photo-${slug}`} share="product-photo" default="none">
      <div className="relative aspect-square overflow-hidden bg-surface ring-1 ring-border">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : DURATION.fast, ease: EASE_OUT }}
            className="absolute inset-0"
          >
            <Image
              src={images[active].url}
              alt={images[active].alt}
              fill
              priority
              fetchPriority="high"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      </ViewTransition>

      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={active === i}
              className={cn(
                "relative aspect-square overflow-hidden bg-surface ring-offset-2",
                active === i ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={img.url}
                alt=""
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
