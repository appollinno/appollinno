import type { Metadata } from "next";
import { JournalExplorer } from "@/components/journal/JournalExplorer";
import { getArticles } from "@/lib/cached-catalog";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = {
  title: "Coffee Journal",
  description:
    "Brewing guides, origin stories, recipes, and roasting craft from the Appollo Coffee Shop team.",
};

export default async function JournalPage() {
  return (
    <PageTransition>
      <Container size="6xl" className="py-page">
        <PageHeader eyebrow="Coffee Journal" title="Learn, Brew, Taste">
          Everything we know about brewing, sourcing, and roasting — written
          by the team that does it every day.
        </PageHeader>

        <div className="mt-10">
          <JournalExplorer articles={await getArticles()} />
        </div>
      </Container>
    </PageTransition>
  );
}
