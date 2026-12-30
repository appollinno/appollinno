import { test, expect, type Page } from "@playwright/test";

// A direct, formula-based contrast check (not canvas pixel-sampling like
// axe-core's color-contrast rule, which produces false positives on small
// uppercase text with wide letter-spacing — see accessibility.spec.ts).
// This walks every visible text node, reads its real computed color and
// effective background via getComputedStyle, and applies the actual
// WCAG 2 contrast formula with the correct large-text threshold.
const PAGES = ["/", "/shop", "/shop/ethiopia-yirgacheffe", "/our-story", "/journal", "/contact", "/login", "/admin/login", "/credits"];

async function findContrastViolations(page: Page) {
  return page.evaluate(() => {
    // Canvas normalises every CSS color syntax (rgb, oklab, color-mix) to RGBA.
    const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    function parseColor(c: string): [number, number, number, number] {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = c;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      return [r, g, b, a / 255];
    }

    function over(fg: number[], alpha: number, bg: number[]) {
      return fg.map((c, i) => c * alpha + bg[i] * (1 - alpha));
    }

    function relLum([r, g, b]: number[]) {
      const lin = (c: number) => {
        c = c / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    }

    function contrast(c1: number[], c2: number[]) {
      const l1 = relLum(c1);
      const l2 = relLum(c2);
      const lighter = Math.max(l1, l2);
      const darker = Math.min(l1, l2);
      return (lighter + 0.05) / (darker + 0.05);
    }

    function effectiveBackground(el: Element): number[] {
      const layers: [number, number, number, number][] = [];
      for (let node: Element | null = el; node; node = node.parentElement) {
        const color = parseColor(getComputedStyle(node).backgroundColor);
        if (color[3] === 0) continue;
        layers.push(color);
        if (color[3] > 0.99) break;
      }
      return layers.reduceRight<number[]>(
        (bg, [r, g, b, a]) => over([r, g, b], a, bg),
        [255, 255, 255]
      );
    }

    const violations: {
      text: string;
      fg: string;
      bg: string;
      ratio: number;
      required: number;
    }[] = [];

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent?.trim();
      if (!text) continue;
      const el = node.parentElement;
      if (!el) continue;
      // Sits on the hero photo; hero-contrast.spec.ts measures those pixels.
      if (el.closest(".on-dark-over-hero") && document.querySelector('[data-hero="visible"]')) continue;
      const style = getComputedStyle(el);
      if (style.visibility === "hidden" || style.display === "none") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      const [fr, fg, fb, fa] = parseColor(style.color);
      const bg = effectiveBackground(el);
      const ratio = contrast(over([fr, fg, fb], fa, bg), bg);

      const fontSize = parseFloat(style.fontSize);
      const fontWeight = parseInt(style.fontWeight, 10) || 400;
      const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const required = isLarge ? 3 : 4.5;

      if (ratio < required) {
        violations.push({
          text: text.slice(0, 40),
          fg: style.color,
          bg: `rgb(${bg.join(",")})`,
          ratio: Math.round(ratio * 100) / 100,
          required,
        });
      }
    }
    return violations;
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const path of PAGES) {
      test(`${path} — all visible text meets WCAG AA contrast`, async ({ page }) => {
        await page.goto(path);
        const violations = await findContrastViolations(page);
        expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
      });
    }

    test("navigation meets WCAG AA contrast once scrolled past the hero", async ({ page }) => {
      await page.goto("/");
      await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
      await expect(page.locator("header .on-dark-over-hero")).toHaveCount(0);
      // The header fades between its two colour sets.
      await expect.poll(() => findContrastViolations(page)).toEqual([]);
    });

    test("open cart, badge, and checkout form meet WCAG AA contrast", async ({ page }) => {
      await page.goto("/shop/kenya-nyeri-aa");
      await page.getByRole("button", { name: "Add to Cart" }).click();
      await expect(page.getByRole("dialog", { name: "Shopping cart" })).toBeVisible();
      expect(await findContrastViolations(page)).toEqual([]);
      await page.getByRole("link", { name: "Checkout" }).click();
      await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
      expect(await findContrastViolations(page)).toEqual([]);
    });
  });
}
