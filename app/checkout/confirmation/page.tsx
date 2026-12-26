"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/lib/orders";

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
      <div className="mx-auto flex min-h-[80vh] max-w-7xl flex-col items-start justify-center px-5 py-28 md:px-8">
        <h1 className="font-display text-5xl leading-none tracking-tight-display md:text-8xl">No recent order found</h1>
        <p className="mt-3 text-foreground-muted">
          We couldn&apos;t find an order for this session.
        </p>
        <Button href="/shop" className="mt-8">
          Shop Coffee
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <h1 className="font-display text-5xl leading-none tracking-tight-display md:text-8xl">
        Order Confirmed
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground-muted">
        Thank you — your order{" "}
        <span className="font-semibold text-foreground">{order.orderNumber}</span> has been
        placed. A confirmation has been sent to {order.shippingAddress.email}.
      </p>

      <div className="mt-12 max-w-2xl bg-surface p-6 md:p-8">
        <h2 className="font-display text-2xl tracking-tight-display">Order Summary</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-6">
              <span className="text-foreground-muted">
                {item.name} ({item.variantLabel}) × {item.quantity}
              </span>
              <span>{formatPrice(item.unitPriceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-border pt-4 font-display text-2xl">
          <span>Total</span>
          <span>{formatPrice(order.totalCents)}</span>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-4">
        <Button href="/shop" variant="secondary">
          Continue Shopping
        </Button>
        <Button href="/account/orders">View Order History</Button>
      </div>
    </div>
  );
}
