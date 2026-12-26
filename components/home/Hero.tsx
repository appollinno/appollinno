"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RoastMeter } from "@/components/ui/RoastMeter";
import type { Product } from "@/lib/types";

interface HeroProps {
  image: { url: string; alt: string };
  /** The lot whose spec is shown in the hero rail. Optional so the hero still
   * renders if the featured list is ever empty. */
  lot?: Product;
}

/** Roast ramp as a scroll tint: light-roast warmth settling to espresso.
 * Hardcoded rather than read from CSS vars because this layer sits over
 * photography on a dark ground in both themes, so it shouldn't flip.
 *
 * Applied as four stacked layers whose OPACITY is animated, not one layer
 * whose backgroundColor is: opacity can be composited, while animating
 * backgroundColor repaints the full viewport as you scroll. */
const ROAST_TINT = [
  { color: "rgb(184, 121, 69)", alpha: 0.14 },
  { color: "rgb(154, 96, 56)", alpha: 0.26 },
  { color: "rgb(112, 69, 46)", alpha: 0.34 },
  { color: "rgb(59, 36, 27)", alpha: 0.46 },
] as const;

/** Which tint layer fades in over which scroll window. Same [0, 1] offset
 * constraint as ROAST_STOPS. Layer 0 is static, so it isn't listed. */
const TINT_WINDOWS: readonly (readonly [number, readonly [number, number]])[] = [
  [1, [0, 0.34]],
  [2, [0.33, 0.67]],
  [3, [0.66, 1]],
] as const;

/* Scroll windows for the rail ticks.
   Every number here MUST stay inside [0, 1] and strictly increase. Framer
   Motion compiles a useScroll-driven useTransform into a native
   ScrollTimeline animation, and the input range becomes WAAPI keyframe
   OFFSETS — which are only legal in [0, 1]. Deriving these arithmetically
   (start - 0.1 ... start + 0.35) produced -0.1 and 1.1, so WAAPI threw
   "Offsets must be monotonically non-decreasing" on mount, React discarded
   the tree, and the nav button detached mid-click in the e2e run. */
const ROAST_STOPS = [
  // Starts fully lit: at rest the hero IS the light-roast end of the ramp.
  { label: "Light", range: [0, 0.001, 0.22, 0.3] },
  { label: "Medium", range: [0.18, 0.27, 0.47, 0.55] },
  { label: "Med-Dark", range: [0.43, 0.52, 0.72, 0.8] },
  { label: "Dark", range: [0.68, 0.77, 0.97, 1] },
] as const;

/** One tick of the roast rail. Split into its own component so each instance
 * calls exactly one `useTransform` — a hook in a fixed-length map would work
 * but reads as a rules-of-hooks violation. */
function RoastTick({
  label,
  range,
  progress,
  settled,
}: {
  label: string;
  range: readonly number[];
  progress: MotionValue<number>;
  settled: boolean;
}) {
  const opacity = useTransform(
    progress,
    [...range],
    settled ? [1, 1, 1, 1] : [range[0] === 0 ? 1 : 0.3, 1, 1, 0.3]
  );

  return (
    <motion.li style={{ opacity }} className="flex items-center gap-2.5">
      <span className="h-px w-5 bg-cream/60" />
      <span className="micro-label text-cream/80">{label}</span>
    </motion.li>
  );
}

/** One stacked tint layer. Each later layer fades in across its third of the
 * scroll, so the tints accumulate and the image visibly darkens as if
 * roasting. Layer 0 is handled by the caller as a plain div — giving it a
 * useTransform would mean a degenerate [0, 0] input range. */
function RoastTintLayer({
  color,
  alpha,
  range,
  progress,
  settled,
}: {
  color: string;
  alpha: number;
  range: readonly [number, number];
  progress: MotionValue<number>;
  settled: boolean;
}) {
  // Ramps to the layer's own alpha, not to 1: these are tints over
  // photography, and four multiply layers at full strength would crush it.
  const opacity = useTransform(
    progress,
    [...range],
    settled ? [alpha, alpha] : [0, alpha]
  );

  return (
    <motion.div
      style={{ opacity, backgroundColor: color, mixBlendMode: "multiply" }}
      className="absolute inset-0"
      aria-hidden="true"
    />
  );
}

export function Hero({ image, lot }: HeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 180]
  );
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0.45, 0.75]);

  return (
    <section
      ref={ref}
      className="relative h-[100vh] min-h-[640px] overflow-hidden bg-charcoal"
    >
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

      {/* Roast tint. Sits BELOW the contrast gradient on purpose: the gradient
          is what guarantees the hero copy's measured contrast, so tinting
          underneath it can't erode those ratios. Reduced motion gets the
          settled end state rather than no roast at all — the design still
          reads, it just doesn't animate. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: ROAST_TINT[0].color,
          opacity: ROAST_TINT[0].alpha,
          mixBlendMode: "multiply",
        }}
        aria-hidden="true"
      />
      {TINT_WINDOWS.map(([i, range]) => (
        <RoastTintLayer
          key={ROAST_TINT[i].color}
          color={ROAST_TINT[i].color}
          alpha={ROAST_TINT[i].alpha}
          range={range}
          progress={scrollYProgress}
          settled={!!prefersReducedMotion}
        />
      ))}

      <motion.div
        style={{ opacity: overlayOpacity }}
        className="absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/30 to-charcoal"
        aria-hidden="true"
      />
      {/* Copy scrim. The gradient above alone left the body paragraph sitting
          over bright foliage once the lot spec pushed it up the hero — bright
          highlights under cream text. This is anchored to the bottom so the
          whole copy column keeps a dark ground at every viewport height.
          Not motion-driven: contrast must not depend on scroll position. */}
      <div
        className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-charcoal via-charcoal/85 to-transparent"
        aria-hidden="true"
      />
      {/* Side scrim for the eyebrow and headline, which sit above the dense
          part of the bottom scrim and cross the brightest leaves. Even across
          narrow screens, where the copy spans the full width. */}
      <div
        className="absolute inset-0 bg-charcoal/50 md:bg-transparent md:bg-gradient-to-r md:from-charcoal/80 md:via-charcoal/40 md:to-transparent"
        aria-hidden="true"
      />

      {/* Roast rail — decorative restatement of the ramp the tint moves through.
          aria-hidden: it conveys scroll position, not content. */}
      <ul
        className="absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-start gap-5 md:flex"
        aria-hidden="true"
      >
        {ROAST_STOPS.map((stop) => (
          <RoastTick
            key={stop.label}
            label={stop.label}
            range={stop.range}
            progress={scrollYProgress}
            settled={!!prefersReducedMotion}
          />
        ))}
      </ul>

      <div className="relative z-10 flex h-full flex-col items-start justify-end px-5 pb-20 md:px-8 md:pb-28">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="micro-label mb-4 text-cream/90"
        >
          Specialty Coffee, Roasted With Purpose
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="font-display text-[14vw] leading-[0.9] tracking-tight-display text-cream sm:text-[11vw] md:text-[8vw] lg:text-[7rem]"
        >
          Wake Up
          <br />
          The Beans
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-6 max-w-md text-base text-cream/80 md:text-lg"
        >
          Single-origin lots, sourced directly from the farms that grow them,
          roasted in small batches, and shipped within days of roasting.
        </motion.p>

        {/* The lot spec: the redesign's core move — real data, in the DOM,
            rather than another line of atmosphere. */}
        {lot && (
          <motion.dl
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t !border-cream/20 pt-5"
          >
            <div>
              <dt className="micro-label text-cream/75">Now Pouring</dt>
              <dd className="mt-1 font-display text-base text-cream">
                {lot.name}
              </dd>
            </div>
            <div>
              <dt className="micro-label text-cream/75">Altitude</dt>
              <dd className="data-figures mt-1 text-base text-cream">
                {lot.origin.altitudeMeters[0]}–{lot.origin.altitudeMeters[1]}m
              </dd>
            </div>
            <div>
              <dt className="micro-label text-cream/75">Roast</dt>
              <dd className="mt-1">
                <RoastMeter level={lot.roastLevel} tone="dark" />
              </dd>
            </div>
          </motion.dl>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-8 flex flex-wrap gap-4"
        >
          <Button href="/shop" variant="primary" size="lg" className="bg-caramel text-charcoal">
            Shop Coffee
          </Button>
          <Button
            href="/our-story"
            variant="secondary"
            size="lg"
            // !-prefixed so these reliably win over the "secondary" variant's
            // own text-foreground/border-foreground utilities regardless of
            // Tailwind's generated CSS order — without it this rendered as
            // near-invisible dark text on the hero image (measured ~1.2:1).
            className="!border-cream !text-cream hover:!bg-cream hover:!text-charcoal"
          >
            Our Story
          </Button>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-cream/70"
        aria-hidden="true"
      >
        <motion.div
          animate={prefersReducedMotion ? {} : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          <ChevronDown size={24} />
        </motion.div>
      </motion.div>
    </section>
  );
}
