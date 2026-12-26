import type { Metadata } from "next";
import Image from "next/image";
import { StoryBlock } from "@/components/story/StoryBlock";
import { Button } from "@/components/ui/Button";
import { img } from "@/lib/data/images";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "How Appollo Coffee Shop sources, roasts, and ships specialty coffee — and why sustainability sits at the center of it.",
};

const CHAPTERS = [
  {
    id: "beginnings",
    label: "Beginnings",
    title: "A roaster built on curiosity",
    paragraphs: [
      "Appollo Coffee Shop opened as a single roaster in a converted warehouse, with one cupping table and a list of farms we wanted to visit in person before buying a single bag of green coffee.",
      "That principle hasn't changed. Every origin on our shelf is one our buying team has either visited directly or sourced through an importer we've worked with for years and trust completely.",
    ],
    image: img("barista", 2, "A barista working at an espresso machine in a dim, modern café"),
    layout: "left",
  },
  {
    id: "sourcing",
    label: "Sourcing",
    title: "Direct relationships, fair pricing",
    paragraphs: [
      "We pay above Fairtrade minimums on every contract, and publish the price we paid for each origin on its product page — not because we're required to, but because transparency is the whole point.",
      "Long-term contracts give our partner farms and cooperatives the stability to invest in processing infrastructure, which is where a huge amount of cup quality is actually won or lost.",
    ],
    image: img("cherries", 2, "Coffee cherries ripening from green to red on the branch"),
    layout: "wide",
  },
  {
    id: "growers",
    label: "Growers",
    title: "The people behind every lot",
    paragraphs: [
      "From the Konga Cooperative in Ethiopia's Gedeo Zone to smallholder family farms in Huila, Colombia, every origin page on our site names the specific farm or cooperative behind that coffee.",
      "We believe knowing who grew your coffee — and how — makes the cup taste like more than just caffeine.",
    ],
    image: img("cherries", 1, "Branches of a coffee plant heavy with ripe red cherries"),
    layout: "right",
  },
  {
    id: "sustainability",
    label: "Sustainability",
    title: "Shade-grown, low-impact, accountable",
    paragraphs: [
      "Over 80% of the coffee we buy is shade-grown under native canopy, which protects biodiversity and reduces the need for chemical fertilizer.",
      "Our bags are compostable kraft with a home-compostable inner lining, and we offset shipping emissions on every order over 1kg. We're not perfect yet — but we report our numbers honestly in our annual sourcing report.",
    ],
    image: img("plantation", 3, "Rain on the leaves of a coffee plant"),
    layout: "left",
  },
  {
    id: "roasting",
    label: "Roasting Philosophy",
    title: "Roast to reveal, not to disguise",
    paragraphs: [
      "We roast to highlight what's distinctive about an origin, not to flatten every bag into the same dark, generic profile. That means lighter roasts on washed, high-altitude lots, and more development time on naturals and lower-altitude coffees that need it.",
      "Every batch is logged and cupped before it ships.",
    ],
    image: img("beans_closeup", 0, "Close-up of dark, glossy roasted coffee beans"),
    layout: "wide",
  },
] as const;

const opener = img("roasting", 0, "An open drum coffee roaster in a small workshop");

export default function OurStoryPage() {
  return (
    <>
      <div className="mx-auto max-w-7xl px-5 pt-28 md:px-8 md:pt-36">
        <h1 className="max-w-5xl text-balance font-display text-5xl leading-[0.92] tracking-tight-display md:text-8xl">
          Coffee, Traced Back to Its Source
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-12">
          <p className="max-w-xl text-lg leading-relaxed text-foreground-muted md:col-span-6 md:text-xl">
            Appollo started in 2019 with a simple frustration: most coffee on
            shelves told you nothing about where it came from, or who grew it.
            We set out to build a roaster that treats sourcing as seriously as
            the roast itself.
          </p>
          <nav aria-label="On this page" className="md:col-span-4 md:col-start-9">
            <ul className="border-t border-border">
              {CHAPTERS.map((chapter) => (
                <li key={chapter.id} className="border-b border-border">
                  <a
                    href={`#${chapter.id}`}
                    className="flex min-h-11 items-center justify-between underline-offset-4 hover:underline"
                  >
                    {chapter.label}
                    <span aria-hidden="true">↓</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="relative mt-14 aspect-[4/3] md:mt-20 md:aspect-auto md:h-[80vh]">
        <Image
          src={opener.url}
          alt={opener.alt}
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="mx-auto mt-16 max-w-7xl px-5 md:mt-24 md:px-8">
        {CHAPTERS.map(({ id, title, paragraphs, image, layout }) => (
          <StoryBlock
            key={id}
            id={id}
            title={title}
            paragraphs={[...paragraphs]}
            image={image}
            layout={layout}
          />
        ))}
      </div>

      <section className="bg-[#8a5432] text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
          <p className="max-w-5xl text-balance font-display text-4xl leading-none tracking-tight-display md:text-7xl">
            If it doesn&apos;t taste the way that lot should, it doesn&apos;t go
            out the door.
          </p>
          <Button href="/shop" size="lg" className="mt-12 !bg-ivory !text-espresso">
            Shop Coffee
          </Button>
        </div>
      </section>
    </>
  );
}
