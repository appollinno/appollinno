"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { JournalArticle } from "@/lib/types";
import { FilterChips } from "@/components/ui/FilterChips";
import { SearchInput } from "@/components/ui/SearchInput";
import { CategoryFromUrl, pushCategory } from "@/components/ui/CategoryFromUrl";
import { searchable } from "@/lib/utils";

const CATEGORIES: JournalArticle["category"][] = [
  "Brewing Guides",
  "Origins",
  "Recipes",
  "Craft",
];

export function JournalExplorer({ articles }: { articles: JournalArticle[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let list = articles;
    if (category !== "All") {
      list = list.filter((a) => a.category === category);
    }
    const q = searchable(query.trim());
    if (q) {
      list = list.filter((a) =>
        [a.title, a.excerpt, ...a.body].some((text) => searchable(text).includes(q))
      );
    }
    return list;
  }, [articles, category, query]);

  return (
    <div>
      <div className="flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-center md:justify-between">
        <FilterChips options={["All", ...CATEGORIES]} value={category} onChange={pushCategory} />
        <SearchInput
          label="Search articles"
          placeholder="Search articles…"
          onChange={setQuery}
        />
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article) => (
          <Link key={article.id} href={`/journal/${article.slug}`} className="group">
            <div className="relative aspect-[4/3] overflow-hidden bg-surface">
              <Image
                src={article.coverImage.url}
                alt={article.coverImage.alt}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-accent">
              {`${article.category} · ${article.readMinutes} min read`}
            </p>
            {/* See ProductCard.tsx for why this is a <p>, not a heading. */}
            <p className="mt-2 font-display text-xl leading-snug">{article.title}</p>
            <p className="mt-2 text-sm text-foreground-muted">{article.excerpt}</p>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-foreground-muted">
          No articles match that search.
        </p>
      )}
      {/* Last, so everything it updates is already in place. */}
      <CategoryFromUrl categories={CATEGORIES} onChange={setCategory} />
    </div>
  );
}
