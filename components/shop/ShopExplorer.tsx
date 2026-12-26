"use client";

import { useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/shop/ProductCard";
import { ROAST_ORDER } from "@/components/ui/RoastMeter";
import { controlClass } from "@/components/ui/Field";
import { SearchParamsSync } from "@/components/ui/SearchParamsSync";
import { CATEGORIES } from "@/lib/data/products";
import { useHydrated } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type { Product, RoastLevel } from "@/lib/types";

type SortKey = "featured" | "best-sellers" | "roast" | "price-asc" | "price-desc" | "rating";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "best-sellers": "Best Sellers",
  roast: "Roast: Light to Dark",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rated",
};

const SORTERS: Record<SortKey, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false),
  "best-sellers": (a, b) => Number(b.bestSeller ?? false) - Number(a.bestSeller ?? false),
  roast: (a, b) => ROAST_ORDER.indexOf(a.roastLevel) - ROAST_ORDER.indexOf(b.roastLevel),
  "price-asc": (a, b) => a.variants[0].priceCents - b.variants[0].priceCents,
  "price-desc": (a, b) => b.variants[0].priceCents - a.variants[0].priceCents,
  rating: (a, b) => b.rating - a.rating,
};

const ROAST_FILL = ["bg-roast-1", "bg-roast-2", "bg-roast-3", "bg-roast-4"];

function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 3} />
      ))}
    </div>
  );
}

export function ShopExplorer({ products }: { products: Product[] }) {
  const hydrated = useHydrated();
  const [category, setCategory] = useState("All");
  const [roast, setRoast] = useState<RoastLevel | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");
  const searchRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          (category === "All" || p.category === category) &&
          (!roast || p.roastLevel === roast) &&
          (!q ||
            p.name.toLowerCase().includes(q) ||
            p.tagline.toLowerCase().includes(q) ||
            p.tastingNotes.some((n) => n.toLowerCase().includes(q)))
      )
      .sort(SORTERS[sort]);
  }, [products, category, roast, query, sort]);

  function clearFilters() {
    setCategory("All");
    setRoast(null);
    setQuery("");
  }

  function applyUrl(params: URLSearchParams) {
    clearFilters();
    setCategory(params.get("category") ?? "All");
    // The navbar's search icon links here with ?focus=search.
    if (params.get("focus") === "search") searchRef.current?.focus();
  }

  return (
    <div className="grid gap-10 pt-10 lg:grid-cols-[14rem_1fr] lg:gap-14">
      <SearchParamsSync onChange={applyUrl} />
      <div className="grid content-start gap-8 sm:grid-cols-2 lg:sticky lg:top-28 lg:grid-cols-1 lg:self-start">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
          />
          <input
            ref={searchRef}
            id="shop-search"
            type="search"
            disabled={!hydrated}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search coffee, notes…"
            aria-label="Search products"
            className={cn(controlClass, "!pl-9 disabled:!bg-background")}
          />
        </div>

        <fieldset disabled={!hydrated}>
          <legend className="text-sm font-semibold">Roast level</legend>
          <div className="mt-3 grid grid-cols-4 gap-1">
            {ROAST_ORDER.map((level, i) => {
              const selected = roast === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRoast(selected ? null : level)}
                  className="group flex min-h-14 flex-col justify-start pt-1 text-left"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block w-full transition-[height] duration-200",
                      ROAST_FILL[i],
                      selected ? "h-5" : "h-2.5 group-hover:h-4"
                    )}
                  />
                  <span
                    className={cn(
                      "mt-2 block text-xs leading-tight",
                      selected ? "font-semibold text-foreground underline underline-offset-4" : "text-foreground-muted"
                    )}
                  >
                    {level}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset disabled={!hydrated}>
          <legend className="text-sm font-semibold">Type</legend>
          <div className="mt-2 flex flex-wrap gap-x-5 lg:flex-col lg:border-t lg:border-border">
            {["All", ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "min-h-11 text-left transition-colors lg:border-b lg:border-border",
                  category === cat
                    ? "font-semibold text-foreground underline underline-offset-4"
                    : "text-foreground-muted hover:text-foreground"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p role="status" className="data-figures text-sm text-foreground-muted">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
          <label className="flex items-center gap-3 text-sm">
            <span className="text-foreground-muted">Sort by</span>
            <select
              id="shop-sort"
              disabled={!hydrated}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="min-h-11 border border-foreground/60 bg-background px-3 text-sm focus-visible:border-primary"
            >
              {Object.entries(SORT_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {filtered.length === 0 ? (
          <div className="border-y border-border py-20 text-center">
            <p className="font-display text-2xl">No coffee matches those filters.</p>
            <button type="button" onClick={clearFilters} className="mt-4 min-h-11 underline underline-offset-4">
              Clear filters
            </button>
          </div>
        ) : (
          <ProductGrid products={filtered} />
        )}
      </div>
    </div>
  );
}
