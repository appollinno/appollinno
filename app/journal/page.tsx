import type { Metadata } from "next";
import { JournalExplorer } from "@/components/journal/JournalExplorer";
import { PageHeader } from "@/components/ui/PageHeader";
import { JOURNAL_ARTICLES } from "@/lib/data/journal";

export const metadata: Metadata = {
  title: "Coffee Journal",
  description:
    "Brewing guides, origin stories, recipes, and roasting craft from the Appollo Coffee Shop team.",
};

export default function JournalPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <PageHeader
        eyebrow="Coffee Journal"
        title="Learn, Brew, Taste"
        intro="Everything we know about brewing, sourcing, and roasting — written by the team that does it every day."
      />
      <JournalExplorer articles={JOURNAL_ARTICLES} />
    </div>
  );
}
