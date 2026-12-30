"use client";

import { Suspense, useLayoutEffect } from "react";
import { useSearchParams } from "next/navigation";

interface CategoryFromUrlProps {
  categories: readonly string[];
  /** Called with the current category, and whether the search box was asked for. */
  onChange: (category: string, wantsSearch: boolean) => void;
}

/**
 * Reports the ?category= filter, so links to it work from any page. The address
 * is only known in the browser, so it lives in this empty component: the list
 * beside it can be in the page from the start and never has to be replaced.
 */
export function CategoryFromUrl(props: CategoryFromUrlProps) {
  return (
    <Suspense fallback={null}>
      <Reader {...props} />
    </Suspense>
  );
}

function Reader({ categories, onChange }: CategoryFromUrlProps) {
  const searchParams = useSearchParams();
  const requested = searchParams.get("category");
  const category = requested && categories.includes(requested) ? requested : "All";
  const wantsSearch = searchParams.get("focus") === "search";

  useLayoutEffect(() => onChange(category, wantsSearch), [category, wantsSearch, onChange]);
  return null;
}

export function pushCategory(category: string) {
  const params = new URLSearchParams(window.location.search);
  if (category === "All") params.delete("category");
  else params.set("category", category);
  const query = params.toString();
  window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
}
