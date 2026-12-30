"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/shop/ProductCard";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/data/products";
import { FilterChips } from "@/components/ui/FilterChips";
import { SearchInput } from "@/components/ui/SearchInput";
import { useCategoryFilter } from "@/lib/use-category-filter";
import { searchable } from "@/lib/utils";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

const SORT_LABELS: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rated",
};

function ExplorerInner({ products }: { products: Product[] }) {
  const { category, setCategory, searchParams } = useCategoryFilter(CATEGORIES);
  const searchRef = useRef<HTMLInputElement>(null);
  const wantsSearch = searchParams.get("focus") === "search";

  useEffect(() => {
    if (!wantsSearch) return;
    searchRef.current?.focus();
    // Drop the flag so the search icon works again next time.
    const params = new URLSearchParams(window.location.search);
    params.delete("focus");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [wantsSearch]);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  const filtered = useMemo(() => {
    let list = products;
    if (category !== "All") {
      list = list.filter((p) => p.category === category);
    }
    const q = searchable(query.trim());
    if (q) {
      list = list.filter((p) =>
        [p.name, p.tagline, ...p.tastingNotes].some((text) => searchable(text).includes(q))
      );
    }
    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.variants[0].priceCents - b.variants[0].priceCents);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.variants[0].priceCents - a.variants[0].priceCents);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    }
    return sorted;
  }, [products, category, query, sort]);

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-center md:justify-between">
        <FilterChips options={["All", ...CATEGORIES]} value={category} onChange={setCategory} />

        <div className="flex flex-wrap gap-3">
          <SearchInput
            ref={searchRef}
            label="Search products"
            placeholder="Search coffee, notes…"
            value={query}
            onChange={setQuery}
          />
          <label className="sr-only" htmlFor="shop-sort">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="border border-control bg-background px-3 py-2 text-sm focus-visible:border-primary"
          >
            {Object.entries(SORT_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="py-4 text-sm text-foreground-muted">
        {filtered.length} {filtered.length === 1 ? "product" : "products"}
      </p>

      {filtered.length === 0 ? (
        <p className="py-16 text-center text-foreground-muted">
          No coffee matches that search — try another term or category.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 4} morph />
          ))}
        </div>
      )}
    </div>
  );
}

export function ShopExplorer({ products }: { products: Product[] }) {
  return (
    <Suspense fallback={<div className="py-16 text-center text-foreground-muted">Loading coffee…</div>}>
      <ExplorerInner products={products} />
    </Suspense>
  );
}
