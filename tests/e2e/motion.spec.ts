import { expect, test, type Page } from "@playwright/test";

const beans = (page: Page) => page.locator("main section").first().locator('img[src*="bean"]');
const positions = (page: Page) =>
  beans(page).evaluateAll((els) =>
    els
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0)
      .map((r) => Math.round(r.y + window.scrollY))
  );

test("hero beans drop in, then hold still until the visitor scrolls", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(3000);
  const settled = await positions(page);
  expect(settled.length).toBeGreaterThan(1);
  await page.waitForTimeout(1000);
  expect(await positions(page)).toEqual(settled);

  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await page.waitForTimeout(500);
  expect(await positions(page)).not.toEqual(settled);
});

test("reduced motion: beans are visible at once and never move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(beans(page).first()).toBeVisible();
  await page.waitForTimeout(500);
  const before = await positions(page);
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await page.waitForTimeout(500);
  expect(await positions(page)).toEqual(before);
});

const film = (page: Page) => page.locator("video");
const filmPaused = (page: Page) => film(page).evaluate((v: HTMLVideoElement) => v.paused);

test("the pouring film plays on screen, pauses on request, and stays paused", async ({ page }) => {
  await page.goto("/");
  expect(await filmPaused(page)).toBe(true);
  await film(page).scrollIntoViewIfNeeded();
  await expect.poll(() => filmPaused(page)).toBe(false);
  await page.getByRole("button", { name: "Pause film" }).click();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await film(page).scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  expect(await filmPaused(page)).toBe(true);
});

test("reduced motion: the pouring film waits to be played", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await film(page).scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  expect(await filmPaused(page)).toBe(true);
  await page.getByRole("button", { name: "Play film" }).click();
  await expect.poll(() => filmPaused(page)).toBe(false);
});

test("a coffee's photo travels from the shop to its page", async ({ page }) => {
  await page.goto("/shop");
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = ((...args: Parameters<typeof start>) => {
      const transition = start(...args);
      void transition.ready.then(() => {
        document.documentElement.dataset.moved = document
          .getAnimations()
          .map((a) => (a.effect as KeyframeEffect).pseudoElement)
          .join(" ");
      });
      return transition;
    }) as typeof document.startViewTransition;
  });
  // The product page loads ahead once its card is on screen, so arrive first.
  const card = page.getByRole("main").getByRole("link", { name: /Colombia Huila/ });
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await card.click();
  await expect(page).toHaveURL(/colombia-huila/);
  await expect(page.locator("html")).toHaveAttribute(
    "data-moved",
    /view-transition-group\(product-photo-colombia-huila\)/
  );
});
