import type { Metadata } from "next";
import { ShopExplorer } from "@/components/shop/ShopExplorer";
import { PageHeader } from "@/components/ui/PageHeader";
import { PRODUCTS } from "@/lib/data/products";

export const metadata: Metadata = {
  title: "Shop Specialty Coffee",
  description:
    "Browse Appollo's single-origin coffees, blends, and decaf — ethically sourced, roasted in small batches.",
};

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <PageHeader
        title="Shop Coffee"
        intro="Single-origin lots, house blends, and a Swiss Water decaf — all roasted to order and shipped within days."
      />
      <ShopExplorer products={PRODUCTS} />
    </div>
  );
}
