import type { RoastLevel } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The four roast steps in order, matching `RoastLevel` in lib/types.ts. */
export const ROAST_ORDER: readonly RoastLevel[] = [
  "Light",
  "Medium",
  "Medium-Dark",
  "Dark",
] as const;

/** Index-matched to ROAST_ORDER; tokens defined in app/globals.css. */
const ROAST_FILL = [
  "bg-roast-1",
  "bg-roast-2",
  "bg-roast-3",
  "bg-roast-4",
] as const;

interface RoastMeterProps {
  level: RoastLevel;
  /** Hide the text label only where an adjacent element already states the
   * roast in text — never to save space, or roast level becomes colour-only. */
  showLabel?: boolean;
  /** `dark` inverts the label colour for use over photography. */
  tone?: "default" | "dark";
  className?: string;
}

/**
 * Renders a lot's roast level as a 4-step ramp plus a text label.
 *
 * The bars are `aria-hidden`: they'd add nothing for a screen reader beyond
 * the label already beside them, and marking them up as an image would just
 * duplicate that text. The information survives with colour unavailable
 * because the *number* of filled bars also encodes the level, and the label
 * states it outright (WCAG 1.4.1).
 */
export function RoastMeter({
  level,
  showLabel = true,
  tone = "default",
  className,
}: RoastMeterProps) {
  const activeIndex = ROAST_ORDER.indexOf(level);

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex items-center gap-[3px]" aria-hidden="true">
        {ROAST_ORDER.map((step, i) => (
          <span
            key={step}
            className={cn(
              "h-1.5 w-3 rounded-ds sm:w-4",
              i <= activeIndex
                ? ROAST_FILL[i]
                : // --border is a 14%-opacity dark token: readable on ivory,
                  // invisible over photography. The dark tone needs its own
                  // track or the ramp looks like one stray bar and a gap.
                  tone === "dark"
                  ? "bg-cream/30"
                  : "bg-border"
            )}
          />
        ))}
      </span>
      {showLabel && (
        <span
          className={cn(
            "micro-label",
            tone === "dark" ? "text-cream/75" : "text-foreground-muted"
          )}
        >
          {level} Roast
        </span>
      )}
    </div>
  );
}
