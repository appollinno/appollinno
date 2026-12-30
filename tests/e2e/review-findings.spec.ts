import { expect, test } from "@playwright/test";
import { addToCart, fillShipping, mockStock, placeOrder, registerCustomer, signInAsAdmin } from "./helpers";

test.describe("Checkout", () => {
  test("blank details and incomplete emails can't get past shipping", async ({ page }) => {
    await addToCart(page, "kenya-nyeri-aa");
    await page.getByRole("link", { name: "Checkout" }).click();
    const incomplete: Record<string, string>[] = [{ Address: "   " }, { Email: "a@b" }];
    for (const bad of incomplete) {
      await fillShipping(page, bad);
      await page.getByRole("button", { name: "Continue to Payment" }).click();
      await expect(page.getByRole("heading", { name: "Shipping Information" })).toBeVisible();
    }
  });

  for (const width of [360, 390]) {
    test(`fits a ${width}px screen with items in the cart`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await addToCart(page, "decaf-colombia-swiss-water");
      await page.getByRole("link", { name: "Checkout" }).click();
      const fits = () =>
        page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      await expect(page.getByRole("heading", { name: "Shipping Information" })).toBeVisible();
      expect(await fits()).toBe(true);
      await fillShipping(page);
      await page.getByRole("button", { name: "Continue to Payment" }).click();
      expect(await fits()).toBe(true);
      await page.getByRole("button", { name: "Review Order" }).click();
      expect(await fits()).toBe(true);
    });
  }

  test("an order shows in history at once, and the next checkout starts fresh", async ({ page }) => {
    let sawEmptyCart = false;
    await registerCustomer(page);
    await page.getByRole("link", { name: "Orders", exact: true }).click();
    await expect(page.getByText("No orders yet")).toBeVisible();

    // Stay on in-site links: a reload would hide a stale page.
    await page.getByRole("link", { name: "Appollo.", exact: true }).first().click();
    await page.getByRole("link", { name: /Shop Coffee/ }).first().click();
    await expect(page.getByRole("heading", { name: "Shop Coffee" })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: /Kenya Nyeri AA/ }).click();
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await page.getByRole("link", { name: "Checkout" }).click();
    await fillShipping(page);
    await page.exposeFunction("reportEmptyCart", () => (sawEmptyCart = true));
    await page.evaluate(() => {
      new MutationObserver(() => {
        if (document.querySelector("main")?.textContent?.includes("Your cart is empty")) {
          (window as unknown as { reportEmptyCart: () => void }).reportEmptyCart();
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    const orderNumber = await placeOrder(page);
    expect(sawEmptyCart).toBe(false);

    await page.getByRole("link", { name: "View Order History" }).click();
    await expect(page.getByRole("row", { name: new RegExp(orderNumber) })).toBeVisible();

    await page.getByRole("contentinfo").getByRole("link", { name: "All Coffee" }).click();
    await expect(page.getByRole("heading", { name: "Shop Coffee" })).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: /Kenya Nyeri AA/ }).click();
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await page.getByRole("link", { name: "Checkout" }).click();
    await expect(page.getByRole("main").getByLabel("Full name")).toHaveValue("");
  });

  test("Enter applies a coupon, and the confirmation adds up", async ({ page }) => {
    await addToCart(page, "kenya-nyeri-aa");
    await page.getByRole("link", { name: "Checkout" }).click();
    await page.getByLabel("Coupon code").fill("wakeup10");
    await page.getByLabel("Coupon code").press("Enter");
    await expect(page.getByText("WAKEUP10 applied")).toBeVisible();
    await fillShipping(page);
    await placeOrder(page);
    await expect(page.getByText("Discount (WAKEUP10)")).toBeVisible();
    await expect(page.getByText("-$1.75")).toBeVisible();
    await expect(page.getByText("$21.75")).toBeVisible();
  });
});

test.describe("Stock", () => {
  test("the cart stops at what is available", async ({ page }) => {
    await mockStock(page, { "APC-KEN-NYE-250": 2 });
    await page.goto("/shop/kenya-nyeri-aa");
    await expect(page.getByText("Only 2 left")).toBeVisible();
    await page.getByRole("button", { name: "Add to Cart" }).click();
    const cart = page.getByRole("dialog", { name: "Shopping cart" });
    const more = cart.getByRole("button", { name: /Increase quantity/ });
    await more.click();
    await expect(more).toBeDisabled();
    await cart.getByRole("button", { name: "Close cart" }).click();
    await expect(page.getByRole("button", { name: "Add to Cart" })).toBeDisabled();
    await expect(page.getByText("All 2 we have left are already in your cart.")).toBeVisible();
  });

  test("a cart that outgrows stock is explained and fixable at checkout", async ({ page }) => {
    await page.goto("/shop/kenya-nyeri-aa");
    await page.getByRole("button", { name: /Increase quantity/ }).click();
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await mockStock(page, { "APC-KEN-NYE-250": 1 });
    await page.getByRole("link", { name: "Checkout" }).click();
    const main = page.getByRole("main");
    await expect(main.getByText("Only 1 left")).toBeVisible();
    await main.getByRole("button", { name: /Decrease quantity/ }).click();
    await expect(main.getByText("Only 1 left")).toBeHidden();
  });

  test("a sold-out coffee says so in the shop", async ({ page }) => {
    await mockStock(page, { "APC-KEN-NYE-250": 0, "APC-KEN-NYE-500": 0, "APC-KEN-NYE-1000": 0 });
    await page.goto("/shop");
    await expect(page.getByRole("link", { name: /Sold Out.*Kenya Nyeri AA/ })).toBeVisible();
  });

  test("a product opens on a size that is in stock", async ({ page }) => {
    await mockStock(page, { "APC-KEN-NYE-250": 0 });
    await page.goto("/shop/kenya-nyeri-aa");
    await expect(page.getByRole("button", { name: "500g Bag", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(page.getByRole("button", { name: "Add to Cart" })).toBeEnabled();
  });
});

test.describe("Finding things", () => {
  test("footer categories work from the shop itself", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByText("11 products")).toBeVisible();
    await page.getByRole("contentinfo").getByRole("link", { name: "Decaf" }).click();
    await expect(page.getByText("1 product", { exact: true })).toBeVisible();
    await page.goBack();
    await expect(page.getByText("11 products")).toBeVisible();
  });

  test("the search icon puts the cursor in the search box, every time", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const box = page.getByRole("searchbox", { name: "Search products" });
    for (let i = 0; i < 2; i++) {
      await page.getByRole("link", { name: "Search products" }).click();
      await expect(box).toBeFocused();
      await expect(page).toHaveURL(/\/shop$/);
      await box.blur();
    }
    await box.fill("tarrazu");
    await expect(page.getByText("1 product", { exact: true })).toBeVisible();
  });
});

test("newsletter errors are visible", async ({ page }) => {
  await page.goto("/contact");
  const footer = page.getByRole("contentinfo");
  await footer.getByLabel("Email address").fill("nope");
  await footer.getByRole("button", { name: "Subscribe" }).click();
  const message = footer.getByText("Please enter a valid email address.");
  await expect(message).toBeVisible();
  expect((await message.boundingBox())!.height).toBeGreaterThan(10);
});

test("the mobile menu closes with Escape and the logo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  await open.click();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await page.getByRole("link", { name: "Appollo.", exact: true }).first().click();
  await expect(open).toBeVisible();
});

test.describe("Admin", () => {
  test("sees what to pack, where to send it, and new orders without reloading", async ({ page }) => {
    await signInAsAdmin(page);
    const nav = page.getByRole("complementary").getByRole("navigation");
    await nav.getByRole("link", { name: "Orders" }).click();
    await expect(page.getByRole("heading", { name: "Orders" })).toBeVisible();
    await nav.getByRole("link", { name: "Overview" }).click();
    await expect(page.getByRole("heading", { name: "Sales Overview" })).toBeVisible();

    const line1 = `${Date.now()} Roastery Lane`;
    const res = await page.request.post("/api/checkout", {
      data: {
        lines: [{ sku: "APC-BRA-CER-500", quantity: 1 }],
        paymentMethod: "card",
        shippingAddress: {
          fullName: "Ama Boateng",
          email: "ama@example.com",
          line1,
          city: "Maputo",
          postalCode: "1100",
          country: "Mozambique",
        },
      },
    });
    const { order } = await res.json();

    await nav.getByRole("link", { name: "Orders" }).click();
    const row = page.getByRole("row", { name: new RegExp(order.orderNumber) });
    await expect(row).toContainText("500g Bag");
    await expect(row).toContainText(line1);
    await expect(row).toContainText("Mozambique");
  });
});

test("form controls have a visible outline (3:1)", async ({ page }) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/contact");
    const ratios = await page.evaluate(() => {
      const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const paint = (...colors: string[]) => {
        for (const c of colors) {
          ctx.fillStyle = c;
          ctx.fillRect(0, 0, 1, 1);
        }
        const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => {
          const c = v / 255;
          return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return [...document.querySelectorAll("input, textarea")].map((el) => {
        let host: Element = el.parentElement!;
        while (getComputedStyle(host).backgroundColor === "rgba(0, 0, 0, 0)") host = host.parentElement!;
        const bg = getComputedStyle(host).backgroundColor;
        const [a, b] = [paint(bg), paint(bg, getComputedStyle(el).borderTopColor)];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
    });
    expect(ratios.length).toBeGreaterThan(4);
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(3);
  }
});
