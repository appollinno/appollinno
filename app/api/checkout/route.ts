import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { findForSale, findUsableCoupon } from "@/lib/catalog";
import { releaseStock, reserveStock, type StockRequest } from "@/lib/inventory";
import { createOrder, generateOrderNumber, type Order, type OrderItem } from "@/lib/orders";
import { cleanEmail, cleanText, readJsonObject } from "@/lib/validation";

const SHIPPING_FLAT_CENTS = 600;
const FREE_SHIPPING_THRESHOLD_CENTS = 5000;

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const lines = body.lines;
  if (!Array.isArray(lines) || lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }
  const shippingAddress = parseAddress(body.shippingAddress);
  if (!shippingAddress) {
    return NextResponse.json(
      { error: "Please check your shipping details: name, a valid email, and a full address are required." },
      { status: 400 }
    );
  }
  const paymentMethod = body.paymentMethod;
  if (paymentMethod !== "card" && paymentMethod !== "paypal") {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
  }

  // The client only says which SKUs and how many; names and prices always
  // come from the catalog.
  const quantities = new Map<string, number>();
  for (const line of lines) {
    if (typeof line?.sku !== "string" || !Number.isSafeInteger(line.quantity) || line.quantity < 1) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }
    quantities.set(line.sku, (quantities.get(line.sku) ?? 0) + line.quantity);
  }

  const items: OrderItem[] = [];
  const stockRequests: StockRequest[] = [];
  for (const [sku, quantity] of quantities) {
    const match = findForSale(sku);
    if (!match) {
      return NextResponse.json(
        { error: "An item in your cart is no longer available." },
        { status: 400 }
      );
    }
    items.push({
      sku,
      name: match.product.name,
      variantLabel: match.variant.label,
      unitPriceCents: match.variant.priceCents,
      quantity,
    });
    stockRequests.push({ sku, baseStock: match.variant.stock, quantity });
  }

  const subtotalCents = items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);

  const requestedCoupon = cleanText(body.couponCode, 40);
  const coupon = requestedCoupon ? findUsableCoupon(requestedCoupon) : null;
  if (requestedCoupon && !coupon) {
    return NextResponse.json(
      { error: `The code ${requestedCoupon.toUpperCase()} is no longer valid.`, reason: "coupon" },
      { status: 409 }
    );
  }
  const couponCode = coupon?.code ?? null;
  const discountRate = (coupon?.percent ?? 0) / 100;
  const discountCents = Math.round(subtotalCents * discountRate);

  const shippingCents =
    subtotalCents - discountCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
  const totalCents = subtotalCents - discountCents + shippingCents;

  // Prices can change while someone is shopping. Never charge a total they
  // haven't seen.
  if (typeof body.expectedTotalCents === "number" && body.expectedTotalCents !== totalCents) {
    return NextResponse.json(
      { error: "Prices have just changed. Please check the new total.", reason: "price" },
      { status: 409 }
    );
  }

  const user = await getCurrentUser();

  const shortage = reserveStock(stockRequests);
  if (shortage) {
    const item = items.find((i) => i.sku === shortage.sku);
    return NextResponse.json(
      {
        error:
          shortage.available > 0
            ? `Only ${shortage.available} left of ${item?.name} (${item?.variantLabel}). Please lower the quantity.`
            : `${item?.name} (${item?.variantLabel}) has just sold out.`,
      },
      { status: 409 }
    );
  }

  // TODO: integrate a real payment provider (Stripe/PayPal sandbox) here.
  // Until credentials are provided, the order is recorded as paid in this
  // mock flow so the rest of the e-commerce experience can be exercised
  // end-to-end (order confirmation, admin order management, etc).
  const order: Order = {
    id: crypto.randomUUID(),
    orderNumber: generateOrderNumber(),
    userId: user?.id ?? null,
    items,
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    couponCode,
    shippingAddress,
    paymentMethod,
    paymentStatus: "paid",
    fulfillmentStatus: "pending",
    createdAt: new Date().toISOString(),
  };
  try {
    createOrder(order);
  } catch (err) {
    releaseStock(stockRequests);
    throw err;
  }

  return NextResponse.json({ order });
}

function parseAddress(value: unknown): Order["shippingAddress"] | null {
  const input = (value ?? {}) as Record<string, unknown>;
  const fullName = cleanText(input.fullName, 100);
  const email = cleanEmail(input.email);
  const line1 = cleanText(input.line1, 200);
  const city = cleanText(input.city, 100);
  const postalCode = cleanText(input.postalCode, 20);
  const country = cleanText(input.country, 60);
  if (!fullName || !email || !line1 || !city || !postalCode || !country) return null;

  return { fullName, email, line1, city, postalCode, country, region: cleanText(input.region, 100) ?? "" };
}
