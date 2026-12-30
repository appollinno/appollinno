import { SavedProducts } from "@/components/account/SavedProducts";
import { getProducts } from "@/lib/cached-catalog";

export default async function SavedProductsPage() {
  return <SavedProducts products={await getProducts()} />;
}
