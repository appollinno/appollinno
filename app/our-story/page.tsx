import type { Metadata } from "next";
import { StoryBlock } from "@/components/story/StoryBlock";
import { img } from "@/lib/data/images";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "How Appollo Coffee Shop sources, roasts, and ships specialty coffee — and why sustainability sits at the center of it.",
};

export default function OurStoryPage() {
  return (
    <PageTransition>
      <Container size="6xl" className="py-page">
        <PageHeader eyebrow="Our Story" title="Coffee, Traced Back to Its Source">
          Appollo started in 2019 with a simple frustration: most coffee on
          shelves told you nothing about where it came from, or who grew it.
          We set out to build a roaster that treats sourcing as seriously as
          the roast itself.
        </PageHeader>

        <div className="mt-8 divide-y divide-border">
          <StoryBlock
            eyebrow="Beginnings"
            title="A roaster built on curiosity"
            paragraphs={[
              "Appollo Coffee Shop opened as a single roaster in a converted warehouse, with one cupping table and a list of farms we wanted to visit in person before buying a single bag of green coffee.",
              "That principle hasn't changed. Every origin on our shelf is one our buying team has either visited directly or sourced through an importer we've worked with for years and trust completely.",
            ]}
            image={img("roaster-drum")}
            priority
          />

          <StoryBlock
            eyebrow="Sourcing"
            title="Direct relationships, fair pricing"
            reverse
            paragraphs={[
              "We pay above Fairtrade minimums on every contract, and name the farm or cooperative behind each origin on its product page, because transparency is the whole point.",
              "Long-term contracts give our partner farms and cooperatives the stability to invest in processing infrastructure, which is where a huge amount of cup quality is actually won or lost.",
            ]}
            image={img("colombia-farm-rows")}
          />

          <StoryBlock
            eyebrow="Growers"
            title="The people behind every lot"
            paragraphs={[
              "From the Konga Cooperative in Ethiopia's Gedeo Zone to smallholder family farms in Huila, Colombia, every origin page on our site names the specific farm or cooperative behind that coffee.",
              "We believe knowing who grew your coffee — and how — makes the cup taste like more than just caffeine.",
            ]}
            image={img("colombia-husked-beans")}
          />

          <StoryBlock
            eyebrow="Sustainability"
            title="Shade-grown, low-impact, accountable"
            reverse
            paragraphs={[
              "Over 80% of the coffee we buy is shade-grown under native canopy, which protects biodiversity and reduces the need for chemical fertilizer.",
              "Our bags are compostable kraft with a home-compostable inner lining, and we offset shipping emissions on every order over 1kg. We're not perfect yet — but we report our numbers honestly in our annual sourcing report.",
            ]}
            image={img("colombia-shade-farm")}
          />

          <StoryBlock
            eyebrow="Roasting Philosophy"
            title="Roast to reveal, not to disguise"
            paragraphs={[
              "We roast to highlight what's distinctive about an origin, not to flatten every bag into the same dark, generic profile. That means lighter roasts on washed, high-altitude lots, and more development time on naturals and lower-altitude coffees that need it.",
              "Every batch is logged and cupped before it ships. If it doesn't taste the way that lot should, it doesn't go out the door.",
            ]}
            image={img("beans-roasted")}
          />
        </div>
      </Container>
    </PageTransition>
  );
}
