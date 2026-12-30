"use client";

import { useState } from "react";
import type { Order } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

const STATUS_OPTIONS: Order["fulfillmentStatus"][] = [
  "pending",
  "fulfilled",
  "shipped",
  "delivered",
];

export function OrdersTable({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [loaded, setLoaded] = useState(initialOrders);
  if (loaded !== initialOrders) {
    setLoaded(initialOrders);
    setOrders(initialOrders);
  }
  const [updating, setUpdating] = useState<string | null>(null);

  async function updateStatus(id: string, status: Order["fulfillmentStatus"]) {
    setUpdating(id);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Update failed");
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
    } finally {
      setUpdating(null);
    }
  }

  if (orders.length === 0) {
    return (
      <p className="mt-6 text-sm text-foreground-muted">
        No orders placed yet this server session. Place a test order through
        the storefront checkout to see it appear here.
      </p>
    );
  }

  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-foreground-muted">
            <th className="py-2 font-medium">Order</th>
            <th className="py-2 pr-4 font-medium">Ship to</th>
            <th className="py-2 font-medium">Items</th>
            <th className="py-2 font-medium">Total</th>
            <th className="py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b border-border align-top">
              <td className="py-3 font-medium">{order.orderNumber}</td>
              <td className="py-3 pr-4">
                <ShipTo address={order.shippingAddress} />
              </td>
              <td className="py-3 pr-4">
                <ul className="space-y-1">
                  {order.items.map((i) => (
                    <li key={i.sku}>
                      {i.quantity} × {i.name}{" "}
                      <span className="text-foreground-muted">({i.variantLabel})</span>
                    </li>
                  ))}
                </ul>
              </td>
              <td className="py-3">{formatPrice(order.totalCents)}</td>
              <td className="py-3">
                <select
                  aria-label={`Status of order ${order.orderNumber}`}
                  value={order.fulfillmentStatus}
                  disabled={updating === order.id}
                  onChange={(e) =>
                    updateStatus(order.id, e.target.value as Order["fulfillmentStatus"])
                  }
                  className="border border-control bg-background px-2 py-1 text-xs capitalize"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ShipTo({ address }: { address: Order["shippingAddress"] }) {
  const cityLine = [address.city, address.region, address.postalCode].filter(Boolean).join(", ");
  return (
    <address className="not-italic">
      {address.fullName}
      <span className="block text-foreground-muted">
        {address.line1}
        <br />
        {cityLine}
        <br />
        {address.country}
      </span>
      <span className="block break-all text-xs text-foreground-muted">{address.email}</span>
    </address>
  );
}
