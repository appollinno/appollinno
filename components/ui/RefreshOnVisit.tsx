"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Next.js keeps visited pages mounted but hidden, and can show them again with
 * old data. Effects re-run each time a page becomes visible, so this fetches
 * fresh data on every visit.
 */
export function RefreshOnVisit() {
  const router = useRouter();
  useEffect(() => router.refresh(), [router]);
  return null;
}
