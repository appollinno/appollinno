// Shared motion tokens — one engineered easing curve and a small duration/
// offset/stagger scale, used everywhere instead of ad hoc per-component
// values. The goal: motion that reads as precise and systems-grade
// (closer to Vercel/Linear/Datadog) rather than soft, cinematic springs
// with large offsets. Every consumer still respects `useReducedMotion()`
// at the call site — this module only supplies the numbers.
export const EASE_OUT = [0.16, 1, 0.3, 1] as const; // confident, fast-out, no overshoot

export const DURATION = {
  fast: 0.22,
  base: 0.36,
  slow: 0.5,
} as const;

export const OFFSET = {
  sm: 10,
  md: 16,
  lg: 28,
} as const;

export const STAGGER = 0.05;

export const VIEWPORT = { once: true, margin: "-80px" } as const;

/** Standard scroll-reveal transform+fade used by section-level entrances. */
export function reveal(reducedMotion: boolean | null, offset: number = OFFSET.md) {
  return {
    initial: { opacity: 0, y: reducedMotion ? 0 : offset },
    whileInView: { opacity: 1, y: 0 },
    viewport: VIEWPORT,
    transition: { duration: reducedMotion ? 0 : DURATION.base, ease: EASE_OUT },
  };
}
