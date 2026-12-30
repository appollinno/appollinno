"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/lib/orders";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";

// sessionStorage doesn't exist during SSR and can't change under us once
// read, so useSyncExternalStore (getServerSnapshot = "not loaded yet") is
// the React-recommended way to read it — see CopyrightYear.tsx for the
// same pattern.
function subscribe() {
  return () => {};
}

// getSnapshot must return a referentially-stable value when the
// underlying data hasn't changed, or useSyncExternalStore re-renders in
// an infinite loop (each call would otherwise return a freshly-parsed
// object). Cache the parse, keyed on the raw string.
let cachedRaw: string | null = null;
let cachedOrder: Order | null = null;

function getSnapshot(): Order | null {
  const raw = sessionStorage.getItem("appollo-last-order");
  if (raw === cachedRaw) return cachedOrder;
  cachedRaw = raw;
  cachedOrder = raw ? safeParseOrder(raw) : null;
  return cachedOrder;
}

function safeParseOrder(raw: string): Order | null {
  try {
    return JSON.parse(raw) as Order;
  } catch {
    return null;
  }
}

function getServerSnapshot(): Order | null {
  return null;
}

export default function ConfirmationPage() {
  const order = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!order) {
    return (
      <Container size="xl" className="py-page text-center">
        <h1 className="type-section">No recent order found</h1>
        <p className="mt-3 text-foreground-muted">
          We couldn&apos;t find an order for this session.
        </p>
        <Button href="/shop" className="mt-8">
          Shop Coffee
        </Button>
      </Container>
    );
  }

  return (
    <Container size="2xl" className="py-page text-center">
      <CheckCircle2 size={48} className="mx-auto text-accent" />
      <h1 className="mt-4 type-section">Order Confirmed</h1>
      <p className="mt-3 text-foreground-muted">
        Thank you — your order <span className="font-semibold">{order.orderNumber}</span>{" "}
        has been placed. Please keep this number for your records.
      </p>

      <Card className="mt-10 text-left">
        <h2 className="font-display text-lg">Order Summary</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between">
              <span className="text-foreground-muted">
                {item.name} ({item.variantLabel}) × {item.quantity}
              </span>
              <span>{formatPrice(item.unitPriceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-foreground-muted">Subtotal</dt>
            <dd>{formatPrice(order.subtotalCents)}</dd>
          </div>
          {order.discountCents > 0 && (
            <div className="flex justify-between text-accent">
              <dt>Discount ({order.couponCode})</dt>
              <dd>-{formatPrice(order.discountCents)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-foreground-muted">Shipping</dt>
            <dd>{order.shippingCents === 0 ? "Free" : formatPrice(order.shippingCents)}</dd>
          </div>
        </dl>
        <div className="mt-2 flex justify-between font-display text-lg">
          <span>Total</span>
          <span>{formatPrice(order.totalCents)}</span>
        </div>
      </Card>

      <div className="mt-10 flex justify-center gap-4">
        <Button href="/shop" variant="secondary">
          Continue Shopping
        </Button>
        <Button href="/account/orders">View Order History</Button>
      </div>
    </Container>
  );
}
