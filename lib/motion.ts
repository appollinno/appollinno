// Shared motion tokens. Every consumer must also check useReducedMotion():
// the CSS override in globals.css doesn't reach Framer Motion.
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
