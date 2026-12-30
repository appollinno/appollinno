import { expect, type Page } from "@playwright/test";

export async function signInAsAdmin(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill("admin@appollo.coffee");
  await page.getByLabel("Password").fill("e2e-admin-password");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

export async function registerCustomer(page: Page) {
  const email = `t.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/register");
  const main = page.getByRole("main");
  await main.getByLabel("Full name").fill("Test Customer");
  await main.getByLabel("Email").fill(email);
  await main.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create Account" }).click();
  await expect(page).toHaveURL(/\/account$/);
  return email;
}

export async function addToCart(page: Page, slug: string) {
  await page.goto(`/shop/${slug}`);
  await page.getByRole("button", { name: "Add to Cart" }).click();
  await expect(page.getByRole("dialog", { name: "Shopping cart" })).toBeVisible();
}

export async function fillShipping(page: Page, overrides: Record<string, string> = {}) {
  const values = {
    "Full name": "Jane Doe",
    Email: "jane@example.com",
    Address: "123 Main St",
    City: "Springfield",
    "Postal code": "12345",
    ...overrides,
  };
  for (const [label, value] of Object.entries(values)) {
    await page.getByRole("main").getByLabel(label, { exact: true }).fill(value);
  }
}

export async function placeOrder(page: Page) {
  await page.getByRole("button", { name: "Continue to Payment" }).click();
  await page.getByRole("button", { name: "Review Order" }).click();
  await page.getByRole("button", { name: /Place Order/ }).click();
  await expect(page.getByRole("heading", { name: "Order Confirmed" })).toBeVisible();
  return (await page.getByText(/^APC-\d+$/).textContent())!;
}

/** Serves fixed live-stock numbers, so tests don't fight over real stock. */
export async function mockStock(page: Page, bySku: Record<string, number>) {
  await page.route("**/api/stock", async (route) => {
    const real = await (await route.fetch()).json();
    await route.fulfill({ json: { ...real, stock: { ...real.stock, ...bySku } } });
  });
}
