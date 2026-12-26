"use client";

import dynamic from "next/dynamic";
import { useInView, useReducedMotion, useScroll } from "framer-motion";
import { Component, useRef, type ReactNode } from "react";
import { AnimatedBean } from "@/components/home/AnimatedBean";
import { cn } from "@/lib/utils";

// three.js is large, so it's only fetched when the bean nears the viewport.
const BeanScene = dynamic(() => import("@/components/home/BeanScene"), { ssr: false });

/** Falls back to the flat SVG bean if WebGL, the chunk or the model fails. */
class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Decorative 3D coffee bean that turns slowly and follows the scroll.
 * If `className` hides it (e.g. on mobile) it never enters the viewport,
 * so neither three.js nor the model is downloaded.
 */
export function InteractiveBean({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const nearby = useInView(ref, { once: true, margin: "300px" });
  const visible = useInView(ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-testid="interactive-bean"
      className={cn("pointer-events-none", className)}
    >
      {nearby && (
        <SceneBoundary fallback={<AnimatedBean className="mx-auto h-full" />}>
          <BeanScene scroll={scrollYProgress} active={visible} still={still} />
        </SceneBoundary>
      )}
    </div>
  );
}
