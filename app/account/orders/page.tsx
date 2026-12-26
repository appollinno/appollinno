import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { AccountShell } from "@/components/account/AccountShell";
import { MOCK_ORDER_HISTORY } from "@/lib/data/mock-order-history";
import { formatDate, formatPrice } from "@/lib/utils";

async function OrdersContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <AccountShell userName={user.name} title="Order History">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-foreground-muted">
              <th className="py-2 font-medium">Order</th>
              <th className="py-2 font-medium">Date</th>
              <th className="py-2 font-medium">Items</th>
              <th className="py-2 font-medium">Status</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_ORDER_HISTORY.map((order) => (
              <tr key={order.orderNumber} className="border-b border-border">
                <td className="py-4 font-medium">{order.orderNumber}</td>
                <td className="py-4 text-foreground-muted">
                  {formatDate(order.date, "short")}
                </td>
                <td className="py-4 text-foreground-muted">{order.items}</td>
                <td className="py-4">
                  <span className="bg-surface px-2 py-1 text-xs uppercase tracking-wide">
                    {order.status}
                  </span>
                </td>
                <td className="py-4 text-right">{formatPrice(order.totalCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AccountShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={<div className="px-5 py-28 text-center text-foreground-muted">Loading…</div>}
    >
      <OrdersContent />
    </Suspense>
  );
}
