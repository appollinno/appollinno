"use client";

import { useSearchParams } from "next/navigation";

/** Category filter kept in the URL, so links to it work from any page. */
export function useCategoryFilter(categories: readonly string[]) {
  const searchParams = useSearchParams();
  const requested = searchParams.get("category");
  const category = requested && categories.includes(requested) ? requested : "All";

  function setCategory(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next === "All") params.delete("category");
    else params.set("category", next);
    const query = params.toString();
    window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
  }

  return { category, setCategory, searchParams };
}
