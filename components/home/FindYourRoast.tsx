"use client";

import { useState } from "react";
import Link from "next/link";
import { ROAST_ORDER } from "@/components/ui/RoastMeter";
import { cn, formatPrice } from "@/lib/utils";
import type { Product, RoastLevel } from "@/lib/types";

/** Section ground per roast. Fixed brand browns, not the theme-aware ramp
 * tokens: each is paired with a solid text colour that clears 4.5:1 on it, in
 * either colour scheme. Text here stays solid (no opacity) so
 * contrast.spec.ts can check it. */
const GROUND: Record<RoastLevel, string> = {
  Light: "bg-[#c98f5c] text-charcoal",
  Medium: "bg-[#8a5432] text-ivory",
  "Medium-Dark": "bg-[#5e3926] text-ivory",
  Dark: "bg-[#2a1912] text-ivory",
};

/** The roast ramp as the way into the catalogue: pick a level and the whole
 * section takes on that roast, listing the lots roasted to it. */
export function FindYourRoast({ products }: { products: Product[] }) {
  const [level, setLevel] = useState<RoastLevel>("Light");
  const activeIndex = ROAST_ORDER.indexOf(level);
  const lots = products.filter((p) => p.roastLevel === level);

  return (
    <section
      aria-labelledby="find-your-roast"
      className={cn("transition-colors duration-500", GROUND[level])}
    >
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <h2
          id="find-your-roast"
          className="font-display text-5xl leading-none tracking-tight-display md:text-8xl"
        >
          Find your roast
        </h2>

        <div role="group" aria-label="Roast level" className="mt-10 grid grid-cols-4 gap-1 md:mt-16 md:gap-2">
          {ROAST_ORDER.map((step, i) => (
            <button
              key={step}
              type="button"
              aria-pressed={step === level}
              onClick={() => setLevel(step)}
              className="group flex min-h-14 flex-col justify-start pt-1 text-left focus-visible:outline-current"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "block h-2 w-full bg-current transition-opacity duration-300 md:h-3",
                  i <= activeIndex ? "opacity-100" : "opacity-25 group-hover:opacity-50"
                )}
              />
              <span
                className={cn(
                  "mt-3 block text-sm leading-tight underline-offset-4 md:text-lg",
                  step === level ? "font-semibold underline" : "group-hover:underline"
                )}
              >
                {step}
              </span>
            </button>
          ))}
        </div>

        <ul className="mt-12 border-t border-current md:mt-16 md:min-h-[27rem]" aria-live="polite">
          {lots.map((lot) => (
            <li key={lot.id} className="border-b border-current">
              <Link
                href={`/shop/${lot.slug}`}
                className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-5 focus-visible:outline-current md:grid-cols-12"
              >
                <span className="font-display text-2xl leading-tight underline-offset-4 group-hover:underline md:col-span-5 md:text-3xl">
                  {lot.name}
                </span>
                <span className="order-3 col-span-2 text-sm md:order-none md:col-span-5 md:text-base">
                  {lot.tastingNotes.join(", ")}
                </span>
                <span className="data-figures text-right font-display text-xl md:col-span-2">
                  {formatPrice(lot.variants[0].priceCents)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
