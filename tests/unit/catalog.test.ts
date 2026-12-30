import { rmSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import { PRODUCTS } from "@/lib/data/products";
import type { Product } from "@/lib/types";

let dir: string;

beforeEach(() => {
  const subdir = `unit-${crypto.randomUUID()}`;
  dir = path.join(process.cwd(), ".data", subdir);
  vi.stubEnv("APPOLLO_DATA_SUBDIR", subdir);
  vi.resetModules();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

const load = async () => ({
  ...(await import("@/lib/catalog")),
  ...(await import("@/lib/catalog-input")),
  ...(await import("@/lib/uploads")),
});

/** What the form sends for a product, before any changes. */
function formFor(p: Product) {
  return {
    ...p,
    ...p.origin,
    altitudeMin: p.origin.altitudeMeters[0],
    altitudeMax: p.origin.altitudeMeters[1],
    variants: p.variants.map(({ weightGrams, priceCents }) => ({ weightGrams, priceCents })),
  } as Record<string, unknown>;
}

const original = PRODUCTS[0];

describe("editing products", () => {
  it("leaves a product unchanged when nothing was edited", async () => {
    const { parseProduct } = await load();
    const { value } = parseProduct(formFor(original), PRODUCTS, original);
    expect(value).toEqual({ ...original, featured: !!original.featured, new: !!original.new, bestSeller: !!original.bestSeller, hidden: false });
  });

  it("can't change the address, SKUs or reviews", async () => {
    const { parseProduct } = await load();
    const { value } = parseProduct(
      { ...formFor(original), id: "x", slug: "x", rating: 5, reviewCount: 9999, name: "New name" },
      PRODUCTS,
      original
    );
    expect(value).toMatchObject({
      id: original.id,
      slug: original.slug,
      rating: original.rating,
      reviewCount: original.reviewCount,
      name: "New name",
    });
    expect(value!.variants.map((v) => v.sku)).toEqual(original.variants.map((v) => v.sku));
  });

  it("gives a new product its own address and SKUs", async () => {
    const { parseProduct } = await load();
    const form = { ...formFor(original), variants: [{ weightGrams: 250, priceCents: 1000, stock: 5 }] };
    const { value } = parseProduct(form, PRODUCTS);
    expect(value!.slug).toBe(`${original.slug}-2`);
    expect(PRODUCTS.flatMap((p) => p.variants.map((v) => v.sku))).not.toContain(value!.variants[0].sku);
    expect(value).toMatchObject({ rating: 0, reviewCount: 0, reviews: [] });
  });

  it.each([
    ["a missing name", { name: " " }, "name"],
    ["a zero price", { variants: [{ weightGrams: 250, priceCents: 0 }] }, "variants"],
    ["a fractional price", { variants: [{ weightGrams: 250, priceCents: 9.5 }] }, "variants"],
    ["no sizes", { variants: [] }, "variants"],
    ["repeated sizes", { variants: [{ weightGrams: 250, priceCents: 1 }, { weightGrams: 250, priceCents: 2 }] }, "variants"],
    ["a new size without stock", { variants: [{ weightGrams: 750, priceCents: 1000 }] }, "variants"],
    ["an unknown category", { category: "Tea" }, "category"],
    ["a photo from another site", { images: [{ url: "https://evil.example/x.jpg", alt: "A photo" }] }, "images"],
    ["a path outside uploads", { images: [{ url: "/uploads/../auth.json", alt: "A photo" }] }, "images"],
    ["a photo without a description", { images: [{ url: original.images[0].url, alt: "" }] }, "images"],
    ["altitudes the wrong way round", { altitudeMin: 2000, altitudeMax: 100 }, "altitudeMax"],
    ["objects instead of text", { tagline: { x: 1 } }, "tagline"],
  ])("rejects %s", async (_, change, field) => {
    const { parseProduct } = await load();
    const { errors } = parseProduct({ ...formFor(original), ...change }, PRODUCTS, original);
    expect(errors).toHaveProperty(field);
  });

  it("takes a hidden product off sale", async () => {
    const { saveProduct, findForSale, listProducts } = await load();
    const { sku } = original.variants[0];
    expect(findForSale(sku)).not.toBeNull();
    saveProduct({ ...original, hidden: true });
    expect(findForSale(sku)).toBeNull();
    expect(listProducts()).toHaveLength(PRODUCTS.length);
  });
});

describe("articles", () => {
  it("splits paragraphs and works out the reading time", async () => {
    const { parseArticle } = await load();
    const { value } = parseArticle(
      {
        title: "Brewing at altitude",
        category: "Brewing Guides",
        date: "2026-12-30",
        excerpt: "Water boils cooler up high.",
        body: `First line\nstill first.\r\n\r\n${"word ".repeat(400)}`,
        coverImage: original.images[0],
      },
      []
    );
    expect(value).toMatchObject({ slug: "brewing-at-altitude", readMinutes: 2 });
    expect(value!.body).toHaveLength(2);
    expect(value!.body[0]).toBe("First line still first.");
  });

  it("rejects dates that don't exist", async () => {
    const { parseArticle } = await load();
    expect(parseArticle({ date: "2026-02-31" }, []).errors).toHaveProperty("date");
  });
});

describe("coupons", () => {
  it("work until the end of their last day, and only while on", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-31T23:00:00Z") });
    const { saveCoupon, findUsableCoupon } = await load();
    saveCoupon({ code: "NEWYEAR", percent: 20, active: true, expiresOn: "2026-12-31" });
    expect(findUsableCoupon(" newyear ")?.percent).toBe(20);
    vi.setSystemTime(new Date("2027-01-01T00:00:00Z"));
    expect(findUsableCoupon("NEWYEAR")).toBeNull();
    saveCoupon({ code: "OFF", percent: 20, active: false, expiresOn: null });
    expect(findUsableCoupon("OFF")).toBeNull();
  });

  it.each([{ code: "HAS SPACE" }, { percent: 0 }, { percent: 100 }, { expiresOn: "soon" }])(
    "rejects %o",
    async (change) => {
      const { parseCoupon } = await load();
      expect(parseCoupon({ code: "GOOD10", percent: 10, active: true, ...change }).errors).toBeDefined();
    }
  );
});

describe("banner", () => {
  it.each(["javascript:alert(1)", "//evil.example", "/\\evil.example", "https://evil.example"])(
    "won't link to %s",
    async (linkHref) => {
      const { parseBanner } = await load();
      const { errors } = parseBanner({ active: true, text: "Hi", linkLabel: "Go", linkHref });
      expect(errors).toHaveProperty("linkHref");
    }
  );
});

describe("photo uploads", () => {
  it("re-encodes photos and drops the location a phone recorded", async () => {
    const { saveUpload, readUpload, isUploadUrl } = await load();
    const phonePhoto = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: "#855328" } })
      .withExif({ IFD3: { GPSLatitudeRef: "S", GPSLatitude: "25/1 57/1 0/1" } })
      .jpeg()
      .toBuffer();
    expect((await sharp(phonePhoto).metadata()).exif).toBeDefined();

    const url = (await saveUpload(phonePhoto))!;
    expect(isUploadUrl(url)).toBe(true);
    const saved = await sharp(readUpload(url.replace("/uploads/", ""))!).metadata();
    expect(saved).toMatchObject({ format: "jpeg", width: 1600 });
    expect(saved.exif).toBeUndefined();
  });

  it.each(["<svg xmlns='http://www.w3.org/2000/svg'/>", "<script>alert(1)</script>", ""])(
    "refuses %s",
    async (content) => {
      const { saveUpload } = await load();
      expect(await saveUpload(Buffer.from(content))).toBeNull();
    }
  );

  it("won't read files outside the uploads folder", async () => {
    const { readUpload } = await load();
    expect(readUpload("../auth.json")).toBeNull();
  });
});
