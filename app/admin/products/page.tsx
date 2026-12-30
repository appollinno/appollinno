import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminPage";
import { Button } from "@/components/ui/Button";
import { listProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/utils";

export default function AdminProductsPage() {
  return (
    <AdminPage
      title="Products"
      intro="Change what the shop sells. Saved changes show on the site straight away."
      action={<Button href="/admin/products/new">New product</Button>}
    >
      {() => (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-foreground-muted">
                <th className="py-2 font-medium">Product</th>
                <th className="py-2 font-medium">Category</th>
                <th className="py-2 font-medium">From</th>
                <th className="py-2 font-medium">In the shop</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {listProducts().map((p) => (
                <tr key={p.id} className="border-b border-border">
                  <td className="py-3 font-medium">{p.name}</td>
                  <td className="py-3 text-foreground-muted">{p.category}</td>
                  <td className="py-3">{formatPrice(p.variants[0].priceCents)}</td>
                  <td className="py-3 text-foreground-muted">{p.hidden ? "Hidden" : "Yes"}</td>
                  <td className="py-3 text-right">
                    <Link
                      href={`/admin/products/${p.id}`}
                      aria-label={`Edit ${p.name}`}
                      className="text-xs underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminPage>
  );
}
