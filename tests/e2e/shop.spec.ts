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

  test("filters by roast level and clears on a second press", async ({ page }) => {
    await page.goto("/shop");
    const dark = page.getByRole("button", { name: "Dark", exact: true });
    await dark.click();
    await expect(dark).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status").filter({ hasText: "2 products" })).toBeVisible();
    await dark.click();
    await expect(page.getByRole("status").filter({ hasText: "11 products" })).toBeVisible();
  });

  test("applies the category in the URL, including when it changes in place", async ({ page }) => {
    await page.goto("/shop?category=Blends");
    await expect(page.getByRole("status").filter({ hasText: "2 products" })).toBeVisible();
    await page.getByRole("contentinfo").getByRole("link", { name: "Decaf" }).click();
    await expect(page.getByRole("status").filter({ hasText: "1 product" })).toBeVisible();
  });

  test("homepage roast picker lists the lots at that roast", async ({ page }) => {
    await page.goto("/");
    const picker = page.getByRole("region", { name: "Find your roast" });
    await picker.getByRole("button", { name: "Medium-Dark" }).click();
    await expect(picker.getByRole("listitem")).toHaveCount(1);
    await expect(picker.getByRole("link", { name: /Guatemala Antigua/ })).toBeVisible();
  });
});
