"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search } from "lucide-react";
import { controlClass } from "@/components/ui/Field";
import { SearchParamsSync } from "@/components/ui/SearchParamsSync";
import { useHydrated } from "@/lib/hooks";
import { cn, formatDate } from "@/lib/utils";
import type { JournalArticle } from "@/lib/types";

const CATEGORIES: JournalArticle["category"][] = [
  "Brewing Guides",
  "Origins",
  "Recipes",
  "Craft",
];

/** The newest match leads at full size; the rest follow as an index. */
function ArticleList({ articles }: { articles: JournalArticle[] }) {
  const [lead, ...rest] = articles;
  if (!lead) return null;

  return (
    <>
      <Link
        href={`/journal/${lead.slug}`}
        className="group grid gap-6 md:grid-cols-12 md:items-end md:gap-10"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-surface md:col-span-8 md:aspect-[16/10]">
          <Image
            src={lead.coverImage.url}
            alt={lead.coverImage.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 768px) 66vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div className="md:col-span-4">
          {/* A <p>, not a heading: see ProductCard.tsx. */}
          <p className="text-balance font-display text-4xl leading-none tracking-tight-display underline-offset-4 group-hover:underline md:text-5xl">
            {lead.title}
          </p>
          <p className="mt-5 leading-relaxed text-foreground-muted">{lead.excerpt}</p>
          <ArticleMeta article={lead} className="mt-5" />
        </div>
      </Link>

      {rest.length > 0 && (
        <ul className="mt-16 border-t border-border md:mt-24">
          {rest.map((article) => (
            <li key={article.id} className="reveal border-b border-border">
              <Link
                href={`/journal/${article.slug}`}
                className="group grid grid-cols-[6rem_1fr] gap-x-5 gap-y-3 py-6 md:grid-cols-12 md:items-center md:gap-x-10 md:py-8"
              >
                <div className="relative aspect-square overflow-hidden bg-surface md:col-span-3 md:aspect-[4/3]">
                  <Image
                    src={article.coverImage.url}
                    alt={article.coverImage.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 96px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="md:col-span-6">
                  <p className="font-display text-2xl leading-tight tracking-tight-display underline-offset-4 group-hover:underline md:text-4xl">
                    {article.title}
                  </p>
                  <p className="mt-3 hidden leading-relaxed text-foreground-muted md:block">
                    {article.excerpt}
                  </p>
                  <ArticleMeta article={article} className="mt-2 md:hidden" />
                </div>
                <ArticleMeta article={article} className="hidden md:col-span-3 md:block md:text-right" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ArticleMeta({ article, className }: { article: JournalArticle; className?: string }) {
  return (
    <p className={cn("text-sm text-foreground-muted", className)}>
      <span className="font-medium text-accent">{article.category}</span>
      <br />
      {formatDate(article.date, "short")}, {article.readMinutes} min read
    </p>
  );
}

export function JournalExplorer({ articles }: { articles: JournalArticle[] }) {
  const hydrated = useHydrated();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter(
      (a) =>
        (category === "All" || a.category === category) &&
        (!q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q))
    );
  }, [articles, category, query]);

  return (
    <div>
      <SearchParamsSync
        onChange={(params) => {
          setCategory(params.get("category") ?? "All");
          setQuery("");
        }}
      />
      <div className="flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-x-6">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              disabled={!hydrated}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={cn(
                "min-h-11 transition-colors",
                category === cat
                  ? "font-semibold text-foreground underline underline-offset-8"
                  : "text-foreground-muted hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative md:w-64">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
          />
          <input
            type="search"
            disabled={!hydrated}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles…"
            aria-label="Search articles"
            className={cn(controlClass, "!pl-9 disabled:!bg-background")}
          />
        </div>
      </div>

      <div className="pt-4">
        <ArticleList articles={filtered} />
        <p role="status" className={cn("text-center font-display text-2xl", filtered.length === 0 && "py-20")}>
          {filtered.length === 0 && "No articles match that search."}
        </p>
      </div>
    </div>
  );
}
