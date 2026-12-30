import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { listArticles, listProducts, readBanner } from "@/lib/catalog";
import type { Product } from "@/lib/types";

// What visitors see. Cached so pages stay static and fast; every admin save
// calls refreshCatalog(), so the next visit gets the new version.
const TAG = "catalog";

export function refreshCatalog() {
  revalidateTag(TAG, { expire: 0 });
}

export async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG);
  return listProducts().filter((p) => !p.hidden);
}

export async function getArticles() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG);
  return listArticles().filter((a) => !a.hidden);
}

export async function getBanner() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG);
  const banner = readBanner();
  return banner.active && banner.text ? banner : null;
}

export async function getProductBySlug(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}

export async function getArticleBySlug(slug: string) {
  return (await getArticles()).find((a) => a.slug === slug);
}

export async function getRelatedProducts(product: Product, limit = 4) {
  const others = (await getProducts()).filter((p) => p.id !== product.id);
  return [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, limit);
}
