import type { Metadata } from "next";
import { ShopExplorer } from "@/components/shop/ShopExplorer";
import { getProducts } from "@/lib/cached-catalog";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = {
  title: "Shop Specialty Coffee",
  description:
    "Browse Appollo's single-origin coffees, blends, and decaf — ethically sourced, roasted in small batches.",
};

export default async function ShopPage() {
  return (
    <PageTransition>
      <Container className="py-page">
        <PageHeader eyebrow="The Full Catalog" title="Shop Coffee">
          Single-origin lots, house blends, and a Swiss Water decaf — all
          roasted to order and shipped within days.
        </PageHeader>

        <div className="mt-10">
          <ShopExplorer products={await getProducts()} />
        </div>
      </Container>
    </PageTransition>
  );
}
