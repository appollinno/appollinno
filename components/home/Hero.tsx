"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { RoastLevel } from "@/lib/types";
import "./Hero.css";

export interface HeroCoffee {
  slug: string;
  name: string;
  roastLevel: RoastLevel;
  tastingNotes: string[];
  priceCents: number;
  weightGrams: number;
}

// Beans darken and swell as they roast, so each level sets a colour and a size.
const ROASTS: Record<RoastLevel, { color: string; scale: number }> = {
  Light: { color: "#b07a45", scale: 0.92 },
  Medium: { color: "#7f4b2a", scale: 0.96 },
  "Medium-Dark": { color: "#573120", scale: 1 },
  Dark: { color: "#33201a", scale: 1.04 },
};

const listNotes = new Intl.ListFormat("en", { type: "conjunction" });

export function Hero({ coffees }: { coffees: HeroCoffee[] }) {
  const [roast, setRoast] = useState<RoastLevel>("Medium");
  const coffee = coffees.find((c) => c.roastLevel === roast) ?? coffees[0];

  return (
    <section
      className="hero"
      style={
        {
          "--roast": ROASTS[coffee.roastLevel].color,
          "--swell": ROASTS[coffee.roastLevel].scale,
        } as CSSProperties
      }
    >
      <div className="hero-inner">
        <div className="hero-bean-frame" aria-hidden="true">
          <div className="hero-bean">
            <div className="hero-tint" />
            <Image
              src="/images/hero/bean.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="hero-relief"
            />
          </div>
        </div>

        <h1 className="hero-headline">
          Wake up <br />
          the beans
        </h1>

        <div className="hero-panel">
          <p className="hero-lede">
            Raw coffee is green and tastes of very little. Roasting brings out
            the jasmine, the caramel and the dark chocolate.
          </p>

          <fieldset className="hero-scale">
            <legend className="hero-legend">Choose your roast</legend>
            <div className="hero-stops">
              {coffees.map(({ roastLevel }) => (
                <label key={roastLevel} className="hero-stop">
                  <input
                    type="radio"
                    name="hero-roast"
                    value={roastLevel}
                    checked={roastLevel === coffee.roastLevel}
                    onChange={() => setRoast(roastLevel)}
                    className="hero-radio"
                  />
                  <span
                    className="hero-swatch"
                    style={{ backgroundColor: ROASTS[roastLevel].color }}
                  />
                  <span className="hero-stop-name">
                    {roastLevel.replace("-D", " d")}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="hero-result" aria-live="polite">
            <p className="hero-coffee-name">{coffee.name}</p>
            <p>Tastes of {listNotes.format(coffee.tastingNotes.map((n) => n.toLowerCase()))}.</p>
            <p>
              {formatPrice(coffee.priceCents)} for {coffee.weightGrams}g
            </p>
          </div>

          <div className="hero-actions">
            <Button
              href={`/shop/${coffee.slug}`}
              size="lg"
              className="hero-button hero-button-primary"
            >
              View this coffee
            </Button>
            <Button href="/shop" variant="ghost" size="lg" className="hero-button hero-button-quiet">
              Shop all coffee
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
