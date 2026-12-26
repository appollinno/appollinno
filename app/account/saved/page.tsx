"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountShell } from "@/components/account/AccountShell";
import { ProductCard } from "@/components/shop/ProductCard";
import { useSavedStore } from "@/lib/store/saved";
import { PRODUCTS } from "@/lib/data/products";

export default function SavedProductsPage() {
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [checked, setChecked] = useState(false);
  const productIds = useSavedStore((s) => s.productIds);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUser(data?.user ?? null))
      .finally(() => setChecked(true));
  }, []);

  useEffect(() => {
    if (checked && !user) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
    }
  }, [checked, user]);

  const savedProducts = PRODUCTS.filter((p) => productIds.includes(p.id));

  if (checked && !user) {
    return null;
  }

  return (
    <AccountShell userName={user?.name} title="Saved Products">
      {savedProducts.length === 0 ? (
        <div className="border-t border-border pt-6">
          <p className="text-foreground-muted">You haven&apos;t saved any products yet.</p>
          <Link href="/shop" className="mt-4 inline-block font-semibold underline underline-offset-4">
            Browse the shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3 lg:gap-x-8">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </AccountShell>
  );
}
