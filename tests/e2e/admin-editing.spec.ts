import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { addToCart, fillShipping, signInAsAdmin } from "./helpers";

// These change what the whole shop shows, so playwright.config.ts runs them last,
// in order. Each puts back what it changed.
test.describe.configure({ mode: "serial" });

const saved = (page: Page) => page.getByText("Saved. The shop is up to date.");

async function editProduct(page: Page, name: string, change: () => Promise<void>) {
  await page.goto("/admin/products");
  await page.getByRole("link", { name: `Edit ${name}` }).click();
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(name);
  await change();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(saved(page)).toBeVisible();
  // It has to stay long enough to read.
  await page.waitForTimeout(1200);
  await expect(saved(page)).toBeVisible();
}

test("a price change reaches the shop, and carts that already had the old price", async ({ browser, page }) => {
  await signInAsAdmin(page);
  const shopper = await (await browser.newContext()).newPage();
  await addToCart(shopper, "sumatra-mandheling");
  await expect(shopper.getByRole("dialog").getByText("$15.00").first()).toBeVisible();
  await shopper.getByRole("link", { name: "Checkout" }).click();
  await fillShipping(shopper);
  await shopper.getByRole("button", { name: "Continue to Payment" }).click();
  await shopper.getByRole("button", { name: "Review Order" }).click();

  await editProduct(page, "Sumatra Mandheling", () =>
    page.getByLabel("Price (USD)").first().fill("18.25")
  );

  // Already on the last step: must not be charged a total they haven't seen.
  await shopper.getByRole("button", { name: /Place Order · \$21\.00/ }).click();
  await expect(shopper.getByText("Prices have just changed.")).toBeVisible();
  await shopper.getByRole("button", { name: /Place Order · \$24\.25/ }).click();
  await expect(shopper.getByRole("heading", { name: "Order Confirmed" })).toBeVisible();

  await shopper.goto("/shop/sumatra-mandheling");
  await expect(shopper.getByText("$18.25").first()).toBeVisible();
  await editProduct(page, "Sumatra Mandheling", () =>
    page.getByLabel("Price (USD)").first().fill("15.00")
  );
});

test("a new coffee with an uploaded photo can be created, bought, and hidden", async ({ browser, page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/products/new");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByText("Please check the highlighted fields.")).toBeVisible();
  await expect(page.getByText("Give the coffee a name.")).toBeVisible();

  const name = `Test Lot ${Date.now()}`;
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("Short line").fill("Plum and cocoa");
  await page.getByLabel("Description").fill("A small lot for testing.");
  await page.getByLabel("Tasting notes").fill("Plum, Cocoa");
  await page.getByLabel("Photo file").setInputFiles(path.resolve("public/images/commons/espresso-crema.jpg"));
  await page.getByLabel("Describe photo 1").fill("An espresso with golden crema");
  await page.getByLabel("Price (USD)").fill("13.5");
  await page.getByLabel("Starting stock").fill("7");
  await page.getByLabel("Country").fill("Mozambique");
  await page.getByLabel("Region").fill("Manica");
  await page.getByLabel("Farm or cooperative").fill("Test Farm");
  await page.getByLabel("Lowest altitude").fill("1000");
  await page.getByLabel("Highest altitude").fill("1400");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page).toHaveURL(/\/admin\/products\/test-lot-\d+$/);

  const shopper = await (await browser.newContext()).newPage();
  await shopper.goto("/shop");
  await shopper.getByRole("main").getByRole("link", { name: new RegExp(name) }).click();
  await expect(shopper.getByText("Only 7 left")).toBeVisible();
  const photo = shopper.getByRole("img", { name: "An espresso with golden crema" });
  await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(shopper.getByText("Customer Reviews")).toHaveCount(0);
  await shopper.getByRole("button", { name: "Add to Cart" }).click();
  await expect(shopper.getByRole("dialog").getByText("$13.50").first()).toBeVisible();

  await page.getByLabel("Hide from the shop").check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(saved(page)).toBeVisible();
  await shopper.goto("/shop");
  await expect(shopper.getByText("11 products")).toBeVisible();
  await expect(shopper.getByText(name)).toHaveCount(0);
  await shopper.goto("/checkout");
  await expect(shopper.getByRole("main").getByText("Sold out — please remove")).toBeVisible();
});

test("a coupon can be added, used, and turned off", async ({ browser, page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/content");
  await page.getByLabel("Code").fill("e2etest25");
  await page.getByLabel("Percent off").fill("25");
  await page.getByRole("button", { name: "Save coupon" }).click();
  await expect(page.getByText("25% off · Working")).toBeVisible();

  const shopper = await (await browser.newContext()).newPage();
  await addToCart(shopper, "guatemala-antigua");
  await shopper.getByRole("link", { name: "Checkout" }).click();
  await shopper.getByLabel("Coupon code").fill("E2ETEST25");
  await shopper.getByRole("button", { name: "Apply" }).click();
  await expect(shopper.getByText("E2ETEST25 applied")).toBeVisible();

  await page.getByRole("button", { name: "Turn off E2ETEST25" }).click();
  await expect(page.getByText("25% off · Off")).toBeVisible();
  await fillShipping(shopper);
  await shopper.getByRole("button", { name: "Continue to Payment" }).click();
  await shopper.getByRole("button", { name: "Review Order" }).click();
  await shopper.getByRole("button", { name: /Place Order/ }).click();
  await expect(shopper.getByText("The code E2ETEST25 is no longer valid.")).toBeVisible();
  await expect(shopper.getByText("E2ETEST25 applied")).toBeHidden();

  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete E2ETEST25" }).click();
  await expect(page.getByText("E2ETEST25", { exact: true })).toHaveCount(0);
});

test("the banner shows on the site and can be switched off", async ({ browser, page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/content");
  await page.getByLabel("Show the banner").check();
  await page.getByLabel("Message").fill("Free tasting this Saturday in Maputo");
  await page.getByLabel("Link text").fill("Details");
  await page.getByLabel("Link to a page").fill("/contact");
  await page.getByRole("button", { name: "Save banner" }).click();
  await expect(page.getByText("Saved. The shop is up to date.")).toBeVisible();

  const shopper = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await shopper.goto("/shop");
  await expect(
    shopper.getByText("Free tasting this Saturday in Maputo").filter({ visible: true })
  ).toHaveCount(1);
  const title = (await shopper.getByRole("heading", { name: "Shop Coffee" }).boundingBox())!;
  const header = (await shopper.getByRole("banner").boundingBox())!;
  expect(title.y).toBeGreaterThan(header.y + header.height);

  await page.getByLabel("Show the banner").uncheck();
  await page.getByRole("button", { name: "Save banner" }).click();
  await expect(page.getByText("Saved. The shop is up to date.")).toBeVisible();
  await shopper.goto("/shop");
  await expect(shopper.getByText("Free tasting this Saturday in Maputo")).toHaveCount(0);
});

test("an article can be written, published, and hidden", async ({ browser, page }) => {
  await signInAsAdmin(page);
  await page.goto("/admin/content/articles/new");
  const title = `Cupping Notes ${Date.now()}`;
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Summary").fill("What we tasted this week.");
  await page.getByLabel("Article", { exact: true }).fill("First paragraph.\n\nSecond paragraph.");
  await page.getByRole("button", { name: "Choose from library" }).click();
  await page.getByRole("dialog").getByRole("button", { name: /drum coffee roaster/ }).click();
  await page.getByRole("button", { name: "Create article" }).click();
  await expect(page).toHaveURL(/articles\/cupping-notes-\d+$/);

  const reader = await (await browser.newContext()).newPage();
  await reader.goto("/journal");
  await reader.getByRole("link", { name: new RegExp(title) }).click();
  await expect(reader.getByText("Second paragraph.")).toBeVisible();

  await page.getByLabel("Hide from the Journal").check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(saved(page)).toBeVisible();
  await reader.goto("/journal");
  await expect(reader.getByText(title)).toHaveCount(0);
});

test("nobody but an admin can change anything", async ({ page }) => {
  for (const [method, url] of [
    ["post", "/api/admin/products"],
    ["put", "/api/admin/products/kenya-nyeri-aa"],
    ["post", "/api/admin/articles"],
    ["put", "/api/admin/coupons"],
    ["delete", "/api/admin/coupons/WAKEUP10"],
    ["put", "/api/admin/banner"],
    ["post", "/api/admin/uploads"],
  ] as const) {
    expect((await page.request[method](url, { data: {} })).status(), `${method} ${url}`).toBe(403);
  }
  await page.goto("/admin/products/new");
  await expect(page).toHaveURL(/\/admin\/login$/);
});
