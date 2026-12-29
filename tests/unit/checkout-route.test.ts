import { rmSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PRODUCTS } from "@/lib/data/products";

const session = vi.hoisted(() => ({ user: null as { id: string } | null }));
vi.mock("@/lib/auth/session", () => ({ getCurrentUser: async () => session.user }));

const variant = PRODUCTS[0].variants[0];
const other = PRODUCTS[1].variants[0];

const shippingAddress = {
  fullName: "Jane Doe",
  email: "jane@example.com",
  line1: "123 Main St",
  city: "Springfield",
  region: "",
  postalCode: "12345",
  country: "United States",
};

let dir: string;

// The store resolves its directory at import time.
async function load() {
  const { POST } = await import("@/app/api/checkout/route");
  const { getStock } = await import("@/lib/inventory");
  const { listOrders } = await import("@/lib/orders");
  const checkout = (lines: unknown) =>
    POST(
      new Request("http://localhost/api/checkout", {
        method: "POST",
        body: JSON.stringify({ lines, paymentMethod: "card", shippingAddress }),
      })
    );
  return { checkout, getStock, listOrders };
}

beforeEach(() => {
  const subdir = `unit-${crypto.randomUUID()}`;
  dir = path.join(process.cwd(), ".data", subdir);
  vi.stubEnv("APPOLLO_DATA_SUBDIR", subdir);
  vi.resetModules();
  session.user = null;
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

describe("POST /api/checkout", () => {
  it("charges the catalog price, ignoring a tampered client price", async () => {
    const { checkout } = await load();
    const res = await checkout([
      { sku: variant.sku, name: PRODUCTS[0].name, variantLabel: variant.label, priceCents: 1, quantity: 1 },
    ]);
    const { order } = await res.json();
    expect(order.subtotalCents).toBe(variant.priceCents);
  });

  it("decrements stock for every line", async () => {
    const { checkout, getStock } = await load();
    const res = await checkout([
      { sku: variant.sku, quantity: 2 },
      { sku: other.sku, quantity: 1 },
    ]);
    expect(res.status).toBe(200);
    expect(getStock(variant.sku, variant.stock)).toBe(variant.stock - 2);
    expect(getStock(other.sku, other.stock)).toBe(other.stock - 1);
  });

  it("rejects an oversell and leaves all stock and orders untouched", async () => {
    const { checkout, getStock, listOrders } = await load();
    const res = await checkout([
      { sku: other.sku, quantity: 1 },
      { sku: variant.sku, quantity: variant.stock + 1 },
    ]);
    expect(res.status).toBe(409);
    expect(getStock(other.sku, other.stock)).toBe(other.stock);
    expect(listOrders()).toHaveLength(0);
  });

  it("counts a SKU split across several lines as one quantity", async () => {
    const { checkout } = await load();
    const res = await checkout([
      { sku: variant.sku, quantity: variant.stock },
      { sku: variant.sku, quantity: 1 },
    ]);
    expect(res.status).toBe(409);
  });

  it.each([-1, 0, 1.5, "2", null])("rejects quantity %s", async (quantity) => {
    const { checkout } = await load();
    expect((await checkout([{ sku: variant.sku, quantity }])).status).toBe(400);
  });

  it("rejects an unknown SKU", async () => {
    const { checkout } = await load();
    expect((await checkout([{ sku: "NOPE", quantity: 1 }])).status).toBe(400);
  });

  it("links the order to the signed-in user, and to nobody for guests", async () => {
    const { checkout, listOrders } = await load();
    await checkout([{ sku: variant.sku, quantity: 1 }]);
    session.user = { id: "user-1" };
    await checkout([{ sku: variant.sku, quantity: 1 }]);
    expect(listOrders().map((o) => o.userId).sort()).toEqual([null, "user-1"].sort());
  });
});
