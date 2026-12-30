import { expect, test } from "@playwright/test";

test.describe("without scripts", () => {
test.use({ javaScriptEnabled: false });

test("before any script runs, the homepage menu is already light on the photo", async ({ page }) => {
  await page.goto("/");
  const logo = page.getByRole("banner").first().getByRole("link", { name: "Appollo." });
  const lightness = await logo.evaluate((el) => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = getComputedStyle(el).color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return (r + g + b) / 3;
  });
  expect(lightness).toBeGreaterThan(180);
});

test("an unknown page keeps the menu and offers a way back", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" }).first()).toBeVisible();
});
});

test("the menu goes dark again after leaving the homepage, and back", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Primary" });
  const lightness = () =>
    nav.getByRole("link", { name: "Appollo." }).evaluate((el) => {
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.fillStyle = getComputedStyle(el).color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return (r + g + b) / 3;
    });
  await page.goto("/");
  await expect.poll(lightness).toBeGreaterThan(180);
  await page.getByRole("main").getByRole("link", { name: "Our Story" }).click();
  await expect(page).toHaveURL(/our-story/);
  await expect.poll(lightness).toBeLessThan(90);
  await nav.getByRole("link", { name: "Appollo." }).click();
  await expect(page.getByRole("heading", { name: /Wake Up/ })).toBeVisible();
  await expect.poll(lightness).toBeGreaterThan(180);
});
