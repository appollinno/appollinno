import { ARTICLE_CATEGORIES, CATEGORIES, PROCESSES, ROASTS } from "@/lib/catalog-options";
import { PHOTOS } from "@/lib/data/images";
import { isUploadUrl } from "@/lib/uploads";
import { cleanText } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import type { Banner, Coupon, JournalArticle, Product, ProductVariant } from "@/lib/types";

// Turns what the admin forms send into catalog entries. Nothing from the
// request is stored without passing through here.

type Input = Record<string, unknown>;
export type Errors = Record<string, string>;
export type Parsed<T> = { value: T; errors?: undefined } | { value?: undefined; errors: Errors };

const LIBRARY = new Set<string>(Object.values(PHOTOS).map((p) => p.path));

class Reader {
  errors: Errors = {};
  constructor(private input: Input) {}

  text(field: string, max: number, message: string, multiline = false) {
    const value = cleanText(this.input[field], max, { multiline });
    if (!value) {
      const tooLong = typeof this.input[field] === "string" && this.input[field].length > max;
      this.errors[field] = tooLong ? `Please keep this under ${max} characters.` : message;
    }
    return value ?? "";
  }

  oneOf<T extends string>(field: string, options: readonly T[]) {
    const value = this.input[field] as T;
    if (!options.includes(value)) this.errors[field] = "Please choose one of the options.";
    return value;
  }

  whole(field: string, min: number, max: number) {
    const value = this.input[field];
    if (Number.isInteger(value) && (value as number) >= min && (value as number) <= max) {
      return value as number;
    }
    this.errors[field] = `Enter a whole number from ${min} to ${max}.`;
    return min;
  }

  flag = (field: string) => this.input[field] === true;

  /** A date as YYYY-MM-DD that exists in the calendar. */
  date(field: string) {
    const value = this.input[field];
    const parsed = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value);
    if (parsed && !Number.isNaN(+parsed) && parsed.toISOString().startsWith(value as string)) {
      return value as string;
    }
    this.errors[field] = "Enter a valid date.";
    return "";
  }

  list(field: string) {
    const value = this.input[field];
    return Array.isArray(value) ? (value.slice(0, 50) as unknown[]) : [];
  }

  photo(value: unknown) {
    const { url, alt } = (value ?? {}) as Input;
    const description = cleanText(alt, 200);
    const known = typeof url === "string" && (LIBRARY.has(url) || isUploadUrl(url));
    return known && description ? { url, alt: description } : null;
  }

  done<T>(value: T): Parsed<T> {
    return Object.keys(this.errors).length > 0 ? { errors: this.errors } : { value };
  }
}

function uniqueSlug(name: string, taken: string[]) {
  const base = slugify(name.normalize("NFD").replace(/\p{Diacritic}/gu, "")) || "untitled";
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

const sizeId = (grams: number) => (grams % 1000 === 0 ? `${grams / 1000}kg` : `${grams}g`);

/** "Costa Rica Tarrazu" becomes COS-RIC-TAR, then -2 and so on if it is taken. */
function skuPrefix(slug: string, taken: Set<string>) {
  const base = `APC-${slug.split("-").slice(0, 3).map((w) => w.slice(0, 3).toUpperCase()).join("-")}`;
  let prefix = base;
  for (let n = 2; [...taken].some((sku) => sku.startsWith(`${prefix}-`)); n++) prefix = `${base}-${n}`;
  return prefix;
}

function readVariants(read: Reader, slug: string, existing: Product | undefined, all: Product[]) {
  const taken = new Set(all.flatMap((p) => p.variants.map((v) => v.sku)));
  const prefix = existing?.variants[0]?.sku.replace(/-\d+$/, "") ?? skuPrefix(slug, taken);
  const rows = read.list("variants");
  const variants: ProductVariant[] = [];

  for (const row of rows) {
    const { weightGrams, priceCents, stock } = (row ?? {}) as Input;
    const valid = (v: unknown, min: number, max: number) =>
      Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
    if (!valid(weightGrams, 1, 25_000) || !valid(priceCents, 1, 1_000_000)) {
      read.errors.variants = "Each size needs a weight in grams and a price above zero.";
      continue;
    }
    const grams = weightGrams as number;
    if (variants.some((v) => v.weightGrams === grams)) {
      read.errors.variants = "Two sizes have the same weight.";
      continue;
    }
    const before = existing?.variants.find((v) => v.weightGrams === grams);
    if (!before && !valid(stock, 0, 100_000)) {
      read.errors.variants = "New sizes need a starting stock of 0 or more.";
      continue;
    }
    variants.push({
      id: before?.id ?? sizeId(grams),
      weightGrams: grams,
      label: before?.label ?? `${sizeId(grams)} Bag`,
      priceCents: priceCents as number,
      sku: before?.sku ?? `${prefix}-${grams}`,
      // Later changes to stock happen on the Inventory page.
      stock: before?.stock ?? (stock as number),
    });
  }
  if (rows.length === 0) read.errors.variants = "Add at least one size.";
  return variants.sort((a, b) => a.weightGrams - b.weightGrams);
}

export function parseProduct(input: Input, all: Product[], existing?: Product): Parsed<Product> {
  const read = new Reader(input);
  const name = read.text("name", 80, "Give the coffee a name.");
  const slug = existing?.slug ?? uniqueSlug(name, all.map((p) => p.slug));

  const images = read.list("images").slice(0, 8).map((i) => read.photo(i));
  if (images.length === 0) read.errors.images = "Add at least one photo.";
  else if (images.includes(null)) read.errors.images = "Every photo needs a short description.";

  const altitude: [number, number] = [read.whole("altitudeMin", 0, 5000), read.whole("altitudeMax", 0, 5000)];
  if (!read.errors.altitudeMax && altitude[1] < altitude[0]) {
    read.errors.altitudeMax = "This must be at least the lower altitude.";
  }

  const tastingNotes = read.list("tastingNotes").flatMap((n) => cleanText(n, 40) ?? []).slice(0, 8);
  if (tastingNotes.length === 0) read.errors.tastingNotes = "Add at least one tasting note.";

  const brewingRecommendations = read.list("brewingRecommendations").slice(0, 8).map((row) => {
    const { method, ratio, time } = (row ?? {}) as Input;
    return { method: cleanText(method, 60), ratio: cleanText(ratio, 30), time: cleanText(time, 30) };
  });
  if (brewingRecommendations.some((b) => !b.method || !b.ratio || !b.time)) {
    read.errors.brewingRecommendations = "Fill in the method, ratio and time, or remove the row.";
  }

  return read.done({
    id: existing?.id ?? slug,
    slug,
    name,
    category: read.oneOf("category", CATEGORIES),
    tagline: read.text("tagline", 120, "Add a short line about the taste."),
    description: read.text("description", 1500, "Add a description."),
    origin: {
      country: read.text("country", 60, "Enter the country."),
      region: read.text("region", 80, "Enter the region."),
      farmOrCooperative: read.text("farmOrCooperative", 100, "Enter the farm or cooperative."),
      altitudeMeters: altitude,
    },
    roastLevel: read.oneOf("roastLevel", ROASTS),
    process: read.oneOf("process", PROCESSES),
    tastingNotes,
    brewingRecommendations: brewingRecommendations as Product["brewingRecommendations"],
    images: images as Product["images"],
    variants: readVariants(read, slug, existing, all),
    // Reviews belong to customers, so they can't be edited here.
    rating: existing?.rating ?? 0,
    reviewCount: existing?.reviewCount ?? 0,
    reviews: existing?.reviews ?? [],
    bestSeller: read.flag("bestSeller"),
    featured: read.flag("featured"),
    new: read.flag("new"),
    hidden: read.flag("hidden"),
  });
}

export function parseArticle(input: Input, all: JournalArticle[], existing?: JournalArticle): Parsed<JournalArticle> {
  const read = new Reader(input);
  const title = read.text("title", 120, "Give the article a title.");
  const slug = existing?.slug ?? uniqueSlug(title, all.map((a) => a.slug));
  const body = read
    .text("body", 15_000, "Write the article.", true)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const coverImage = read.photo(input.coverImage);
  if (!coverImage) read.errors.coverImage = "Choose a cover photo and describe it.";

  return read.done({
    id: existing?.id ?? slug,
    slug,
    title,
    excerpt: read.text("excerpt", 300, "Add a one or two sentence summary."),
    category: read.oneOf("category", ARTICLE_CATEGORIES),
    readMinutes: Math.max(1, Math.round(body.join(" ").split(" ").length / 200)),
    date: read.date("date"),
    coverImage: coverImage!,
    body,
    hidden: read.flag("hidden"),
  });
}

export function parseCoupon(input: Input): Parsed<Coupon> {
  const read = new Reader(input);
  const code = read.text("code", 20, "Enter a code.").toUpperCase();
  if (!read.errors.code && !/^[A-Z0-9]{3,20}$/.test(code)) {
    read.errors.code = "Use 3 to 20 letters and numbers, without spaces.";
  }
  return read.done({
    code,
    percent: read.whole("percent", 1, 90),
    active: read.flag("active"),
    expiresOn: input.expiresOn ? read.date("expiresOn") : null,
  });
}

export function parseBanner(input: Input): Parsed<Banner> {
  const read = new Reader(input);
  const active = read.flag("active");
  const text = cleanText(input.text, 120) ?? "";
  const linkLabel = cleanText(input.linkLabel, 30) ?? "";
  const linkHref = cleanText(input.linkHref, 200) ?? "";
  if (active && !text) read.errors.text = "Write the message, up to 120 characters.";
  if (Boolean(linkLabel) !== Boolean(linkHref)) read.errors.linkLabel = "Fill in both link fields, or neither.";
  // Pages on this site only: "/shop" but not "//elsewhere.com" or "javascript:".
  if (linkHref && !/^\/(?![/\\])[^\s\\]*$/.test(linkHref)) {
    read.errors.linkHref = "Start with a slash, like /shop.";
  }
  return read.done({ active, text, linkLabel, linkHref });
}
