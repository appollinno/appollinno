import { test, expect, type Page } from "@playwright/test";

const MODEL = "/models/coffee-bean.glb";

function trackModel(page: Page) {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith(MODEL)) requests.push(r.url());
  });
  return requests;
}

const heading = (page: Page) => page.getByRole("heading", { name: /roasted in small batches/i });

test.describe("Craftsmanship 3D bean", () => {
  test("loads only once scrolled near, on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const requests = trackModel(page);
    await page.goto("/", { waitUntil: "networkidle" });
    expect(requests).toHaveLength(0);

    const loaded = page.waitForResponse((r) => r.url().endsWith(MODEL));
    await heading(page).scrollIntoViewIfNeeded();
    expect((await loaded).ok()).toBe(true);
    await expect(page.getByTestId("interactive-bean").locator("canvas")).toBeVisible();
  });

  test("is never downloaded on small screens", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const requests = trackModel(page);
    await page.goto("/");
    await heading(page).scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    await expect(page.getByTestId("interactive-bean")).toBeHidden();
    expect(requests).toHaveLength(0);
  });

  test("falls back to the SVG bean without WebGL", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...rest]);
      } as typeof original;
    });
    await page.goto("/");
    await heading(page).scrollIntoViewIfNeeded();
    await expect(page.getByTestId("interactive-bean").locator("svg")).toBeVisible();
    await expect(heading(page)).toBeVisible();
  });
});
