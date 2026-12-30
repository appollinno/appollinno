import { test, expect } from "@playwright/test";

test.describe("Shop catalog", () => {
  test("lists products and filters by category", async ({ page }) => {
    await page.goto("/shop");
    const productLinks = page.locator("a[href^='/shop/']");
    await expect(productLinks.first()).toBeVisible();

    await page.getByRole("button", { name: "Decaf" }).click();
    await expect(page.getByText(/1 product/i)).toBeVisible();
  });

  test("search narrows results", async ({ page }) => {
    await page.goto("/shop");
    await page.getByPlaceholder("Search coffee, notes…").fill("Yirgacheffe");
    // Product card titles are <p>, not headings — see ProductCard.tsx.
    await expect(page.getByText("Ethiopia Yirgacheffe")).toBeVisible();
    await expect(page.getByText("Colombia Huila")).not.toBeVisible();
  });

  test("product detail page shows origin and brewing info", async ({ page }) => {
    await page.goto("/shop/ethiopia-yirgacheffe");
    await expect(page.getByRole("heading", { name: "Ethiopia Yirgacheffe" })).toBeVisible();
    await expect(page.getByText("Brewing Recommendations")).toBeVisible();
    await expect(page.getByText("Tasting Notes")).toBeVisible();
  });

  test("text typed before the page has finished starting is kept", async ({ page }) => {
    // Hold the scripts back, as a slow phone would.
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      await new Promise((r) => setTimeout(r, 900));
      await route.continue();
    });
    await page.goto("/shop", { waitUntil: "commit" });
    const box = page.getByRole("searchbox", { name: "Search products" });
    await box.pressSequentially("decaf");
    await expect(page.getByText("1 product", { exact: true })).toBeVisible();
    await expect(box).toHaveValue("decaf");
  });
});
