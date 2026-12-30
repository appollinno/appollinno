import Link from "next/link";
import { AdminPage } from "@/components/admin/AdminPage";
import { BannerForm } from "@/components/admin/BannerForm";
import { CouponManager } from "@/components/admin/CouponManager";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { listArticles, listCoupons, readBanner } from "@/lib/catalog";

export default function AdminContentPage() {
  return (
    <AdminPage
      title="Content & Promotions"
      intro="Coupons, the site banner and the Coffee Journal. Saved changes show straight away."
    >
      {() => (
          <div className="mt-8 grid items-start gap-8 xl:grid-cols-2">
            <Card>
              <h2 className="font-display text-lg">Coupons</h2>
              <CouponManager coupons={listCoupons()} today={new Date().toISOString().slice(0, 10)} />
            </Card>

            <Card>
              <h2 className="font-display text-lg">Site banner</h2>
              <BannerForm banner={readBanner()} />
            </Card>

            <Card className="xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-lg">Coffee Journal</h2>
                <Button href="/admin/content/articles/new" variant="secondary">
                  New article
                </Button>
              </div>
              <ul className="mt-4 text-sm">
                {listArticles().map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-4 border-b border-border py-3">
                    <span>
                      {a.title}
                      <span className="ml-3 text-xs text-foreground-muted">
                        {a.category}
                        {a.hidden && " · Hidden"}
                      </span>
                    </span>
                    <Link
                      href={`/admin/content/articles/${a.id}`}
                      aria-label={`Edit ${a.title}`}
                      className="text-xs underline"
                    >
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
      )}
    </AdminPage>
  );
}
