import { PRODUCTS } from "@/lib/data/products";
import { JOURNAL_ARTICLES } from "@/lib/data/journal";
import { DEFAULT_COUPONS } from "@/lib/data/coupons";
import { readStore, withStore } from "@/lib/server-store";
import type { Banner, Coupon, JournalArticle, Product } from "@/lib/types";

// What the admin area has changed, on top of the catalog that ships in
// lib/data. Replace with the Supabase tables once a database is connected.
// Pages read through lib/cached-catalog.ts; this is always up to date.
interface CatalogEdits {
  products: Record<string, Product>;
  articles: Record<string, JournalArticle>;
  coupons: Coupon[];
  banner: Banner;
}

const STORE_NAME = "catalog";
const NO_EDITS: CatalogEdits = {
  products: {},
  articles: {},
  coupons: DEFAULT_COUPONS,
  banner: { active: false, text: "", linkLabel: "", linkHref: "" },
};

const load = () => readStore<CatalogEdits>(STORE_NAME, NO_EDITS);

function edit(change: (edits: CatalogEdits) => Partial<CatalogEdits>) {
  withStore<CatalogEdits, void>(STORE_NAME, NO_EDITS, (edits) => ({
    next: { ...edits, ...change(edits) },
    result: undefined,
  }));
}

function withEdits<T extends { id: string }>(original: T[], edits: Record<string, T>) {
  const added = Object.values(edits).filter((e) => !original.some((o) => o.id === e.id));
  return [...original.map((o) => edits[o.id] ?? o), ...added];
}

export const listProducts = () => withEdits(PRODUCTS, load().products);
export const findProduct = (id: string) => listProducts().find((p) => p.id === id);
export const saveProduct = (product: Product) =>
  edit(({ products }) => ({ products: { ...products, [product.id]: product } }));

/** Looks up a size that is currently for sale. */
export function findForSale(sku: string) {
  return findBySku(sku, listProducts().filter((p) => !p.hidden));
}

export function findBySku(sku: string, products = listProducts()) {
  for (const product of products) {
    const variant = product.variants.find((v) => v.sku === sku);
    if (variant) return { product, variant };
  }
  return null;
}

export const listArticles = () => withEdits(JOURNAL_ARTICLES, load().articles);
export const findArticle = (id: string) => listArticles().find((a) => a.id === id);
export const saveArticle = (article: JournalArticle) =>
  edit(({ articles }) => ({ articles: { ...articles, [article.id]: article } }));

export const listCoupons = () => load().coupons;
export const saveCoupon = (coupon: Coupon) =>
  edit(({ coupons }) => ({
    coupons: coupons.some((c) => c.code === coupon.code)
      ? coupons.map((c) => (c.code === coupon.code ? coupon : c))
      : [...coupons, coupon],
  }));
export const deleteCoupon = (code: string) =>
  edit(({ coupons }) => ({ coupons: coupons.filter((c) => c.code !== code) }));

/** The coupon, if it can be used today. */
export function findUsableCoupon(code: string) {
  const coupon = listCoupons().find((c) => c.code === code.trim().toUpperCase());
  const today = new Date().toISOString().slice(0, 10);
  return coupon?.active && (!coupon.expiresOn || coupon.expiresOn >= today) ? coupon : null;
}

export const readBanner = () => load().banner;
export const saveBanner = (banner: Banner) => edit(() => ({ banner }));
