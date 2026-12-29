import { test, expect } from "@playwright/test";

test.describe("Cart and checkout", () => {
  test("add to cart, checkout, and reach confirmation", async ({ page }) => {
    await page.goto("/shop/ethiopia-yirgacheffe");
    await page.getByRole("button", { name: "Add to Cart" }).click();

    // Cart drawer opens with the item
    const cartDialog = page.getByRole("dialog", { name: "Shopping cart" });
    await expect(cartDialog).toBeVisible();
    await expect(cartDialog.getByText("Ethiopia Yirgacheffe")).toBeVisible();

    await page.getByRole("link", { name: "Checkout" }).click();
    await expect(page).toHaveURL(/\/checkout$/);

    const main = page.getByRole("main");
    await main.getByLabel("Full name").fill("Jane Doe");
    await main.getByLabel("Email").fill("jane@example.com");
    await main.getByLabel("Address").fill("123 Main St");
    await main.getByLabel("City").fill("Springfield");
    await main.getByLabel("Postal code").fill("12345");
    await page.getByRole("button", { name: "Continue to Payment" }).click();

    await expect(page.getByText("Sandbox mode")).toBeVisible();
    await page.getByRole("button", { name: "Review Order" }).click();

    await expect(page.getByText("Jane Doe")).toBeVisible();
    await page.getByRole("button", { name: /Place Order/ }).click();

    await expect(page).toHaveURL(/\/checkout\/confirmation/);
    await expect(page.getByRole("heading", { name: "Order Confirmed" })).toBeVisible();
  });

  test("empty cart redirects checkout to a friendly message", async ({ page }) => {
    await page.goto("/checkout");
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
  });

  test("two coffees in the same bag size stay separate lines", async ({ page }) => {
    const cart = page.getByRole("dialog", { name: "Shopping cart" });
    for (const slug of ["ethiopia-yirgacheffe", "colombia-huila"]) {
      await page.goto(`/shop/${slug}`);
      await page.getByRole("button", { name: "Add to Cart" }).click();
      await expect(cart).toBeVisible();
    }
    await expect(cart.getByRole("listitem")).toHaveCount(2);
    await expect(cart.getByText("Colombia Huila")).toBeVisible();
  });

  test("a signed-in order reaches order history and reduces stock", async ({ page }) => {
    const slug = "rwanda-nyamasheke";
    const readStock = async () =>
      Object.values((await (await page.request.get(`/api/stock?product=${slug}`)).json()).stock)[0];

    await page.request.post("/api/auth/register", {
      data: {
        name: "Order Tester",
        email: `orders.${Date.now()}.${Math.random()}@example.com`,
        password: "password123",
      },
    });
    await page.goto("/account/orders");
    await expect(page.getByText("No orders yet")).toBeVisible();

    const sku = Object.keys(
      (await (await page.request.get(`/api/stock?product=${slug}`)).json()).stock
    )[0];
    const before = Number(await readStock());
    const res = await page.request.post("/api/checkout", {
      data: {
        lines: [{ sku, quantity: 2 }],
        paymentMethod: "card",
        shippingAddress: {
          fullName: "Order Tester",
          email: "orders@example.com",
          line1: "1 Test St",
          city: "Maputo",
          region: "",
          postalCode: "1100",
          country: "Mozambique",
        },
      },
    });
    const { order } = await res.json();

    await page.goto("/account/orders");
    await expect(page.getByText(order.orderNumber)).toBeVisible();
    // Other workers may also be buying, so only the direction is guaranteed.
    expect(Number(await readStock())).toBeLessThanOrEqual(before - 2);
  });
});
