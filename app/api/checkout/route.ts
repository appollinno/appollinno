import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { findBySku } from "@/lib/data/products";
import { reserveStock } from "@/lib/inventory";
import { createOrder, generateOrderNumber, type OrderItem } from "@/lib/orders";
import { COUPONS } from "@/lib/store/cart";

interface CheckoutLine {
  sku: string;
  quantity: number;
}

interface CheckoutBody {
  lines: CheckoutLine[];
  couponCode?: string | null;
  paymentMethod: "card" | "paypal";
  shippingAddress: {
    fullName: string;
    email: string;
    line1: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  };
}

const SHIPPING_FLAT_CENTS = 600;
const FREE_SHIPPING_THRESHOLD_CENTS = 5000;

export async function POST(request: Request) {
  let body: CheckoutBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!Array.isArray(body.lines) || body.lines.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }
  const addr = body.shippingAddress;
  if (!addr?.fullName || !addr?.email || !addr?.line1 || !addr?.city || !addr?.postalCode || !addr?.country) {
    return NextResponse.json({ error: "Missing shipping details" }, { status: 400 });
  }
  if (body.paymentMethod !== "card" && body.paymentMethod !== "paypal") {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
  }

  // The client only says which SKUs and how many; names and prices always
  // come from the catalog.
  const quantities = new Map<string, number>();
  for (const line of body.lines) {
    if (!Number.isInteger(line?.quantity) || line.quantity < 1) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }
    quantities.set(line.sku, (quantities.get(line.sku) ?? 0) + line.quantity);
  }

  const items: OrderItem[] = [];
  const stockRequests = [];
  for (const [sku, quantity] of quantities) {
    const match = findBySku(sku);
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

  const couponCode = body.couponCode?.toUpperCase() || null;
  const discountRate = couponCode ? COUPONS[couponCode] ?? 0 : 0;
  const discountCents = Math.round(subtotalCents * discountRate);

  const shippingCents =
    subtotalCents - discountCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
  const totalCents = subtotalCents - discountCents + shippingCents;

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
  const order = createOrder({
    id: crypto.randomUUID(),
    orderNumber: generateOrderNumber(),
    userId: user?.id ?? null,
    items,
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    couponCode,
    shippingAddress: addr,
    paymentMethod: body.paymentMethod,
    paymentStatus: "paid",
    fulfillmentStatus: "pending",
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ order });
}
