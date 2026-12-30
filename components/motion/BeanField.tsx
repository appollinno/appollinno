"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface Bean {
  /** Position of the bean's centre, in % of the field. */
  x: number;
  y: number;
  /** Width in px on desktop; phones use about two thirds of it. */
  size: number;
  rotate: number;
  /** 0 is far away, 1 is close to the viewer. Closer beans move more. */
  depth: number;
  /** Leave out on phones, where it would sit behind text. */
  desktopOnly?: boolean;
}

interface BeanFieldProps {
  beans: Bean[];
  /** 0 to 1 as the section scrolls past. */
  progress: MotionValue<number>;
  className?: string;
}

/**
 * Real coffee beans at different depths. They drop in once, then move only
 * with scrolling and the pointer, so there is no endless motion to pause.
 */
export function BeanField({ beans, progress, className }: BeanFieldProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();
  const pointerX = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const pointerY = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (prefersReducedMotion || !window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointerX.set(e.clientX / window.innerWidth - 0.5);
      pointerY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [prefersReducedMotion, pointerX, pointerY]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {beans.map((bean, i) => (
        <FloatingBean
          key={i}
          bean={bean}
          index={i}
          progress={progress}
          pointerX={pointerX}
          pointerY={pointerY}
          still={!!prefersReducedMotion}
          dropped={inView}
        />
      ))}
    </div>
  );
}

interface FloatingBeanProps {
  bean: Bean;
  index: number;
  progress: MotionValue<number>;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  still: boolean;
  dropped: boolean;
}

function FloatingBean({ bean, index, progress, pointerX, pointerY, still, dropped }: FloatingBeanProps) {
  const reach = still ? 0 : bean.depth;
  const x = useTransform(pointerX, (v) => v * -60 * reach);
  const y = useTransform(() => progress.get() * -420 * reach + pointerY.get() * -40 * reach);
  const rotate = useTransform(progress, [0, 1], [bean.rotate, bean.rotate + 140 * reach]);

  return (
    <motion.div
      style={{
        left: `${bean.x}%`,
        top: `${bean.y}%`,
        x,
        y,
        rotate,
        // Distant beans fall out of focus, like the background of a photo.
        filter: bean.depth < 0.4 ? "blur(2.5px)" : undefined,
        ["--bean" as string]: `${bean.size}px`,
      }}
      className={cn(
        "absolute w-[calc(var(--bean)*0.66)] will-change-transform md:w-[var(--bean)]",
        bean.desktopOnly && "hidden md:block"
      )}
    >
      <motion.div
        initial={still ? false : { opacity: 0, y: -260 * (0.4 + bean.depth), rotate: -90 }}
        animate={still || dropped ? { opacity: 1, y: 0, rotate: 0 } : undefined}
        transition={{ duration: 0.9 + bean.depth * 0.4, delay: 0.15 + index * 0.09, ease: EASE_OUT }}
      >
        <Image
          src="/images/bean.webp"
          alt=""
          width={367}
          height={328}
          unoptimized
          className="h-auto w-full -translate-x-1/2 -translate-y-1/2"
        />
      </motion.div>
    </motion.div>
  );
}
