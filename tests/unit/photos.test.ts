import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PHOTOS } from "@/lib/data/images";
import { PRODUCTS } from "@/lib/data/products";

describe("photos", () => {
  it("gives every coffee its own main photo", () => {
    const main = PRODUCTS.map((p) => p.images[0].url);
    expect(new Set(main).size).toBe(PRODUCTS.length);
  });

  it("never repeats a photo within one coffee's gallery", () => {
    for (const p of PRODUCTS) {
      expect(new Set(p.images.map((i) => i.url)).size, p.name).toBe(p.images.length);
    }
  });

  it.each(Object.entries(PHOTOS))("%s exists and is credited", (_, photo) => {
    expect(existsSync(`public${photo.path}`)).toBe(true);
    expect(photo.artist).not.toBe("");
    expect(photo.license).not.toBe("");
    expect(photo.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    expect(photo.alt.length).toBeGreaterThan(10);
  });
});
