import type { JournalArticle, Product } from "@/lib/types";

export const CATEGORIES = ["Single Origin", "Blends", "Decaf"] as const satisfies Product["category"][];
export const ROASTS = ["Light", "Medium", "Medium-Dark", "Dark"] as const satisfies Product["roastLevel"][];
export const PROCESSES = ["Washed", "Natural", "Honey", "Anaerobic"] as const satisfies Product["process"][];
export const ARTICLE_CATEGORIES = [
  "Brewing Guides",
  "Origins",
  "Recipes",
  "Craft",
] as const satisfies JournalArticle["category"][];
