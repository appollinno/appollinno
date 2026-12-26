import { Hero } from "@/components/home/Hero";
import { IntroStatement } from "@/components/home/IntroStatement";
import { FeaturedCollection } from "@/components/home/FeaturedCollection";
import { FindYourRoast } from "@/components/home/FindYourRoast";
import { CraftsmanshipStory } from "@/components/home/CraftsmanshipStory";
import { BrewingExperience } from "@/components/home/BrewingExperience";
import { Testimonials } from "@/components/home/Testimonials";
import { PRODUCTS } from "@/lib/data/products";
import { TESTIMONIALS } from "@/lib/data/testimonials";
import { img } from "@/lib/data/images";

const featured = PRODUCTS.filter((p) => p.featured);

const brewingSteps = [
  {
    title: "Grind Fresh",
    description:
      "Grind just before brewing — a burr grinder set to medium-fine keeps extraction even and consistent.",
    image: img("pourover", 3, "Freshly ground coffee in an open drip filter, before any water is added"),
  },
  {
    title: "Bloom & Pour",
    description:
      "Bloom with twice the coffee's weight in water, then pour in slow, steady circles for an even extraction.",
    image: img("pourover", 4, "Wet, bloomed coffee grounds in the same drip filter"),
  },
  {
    title: "Pour & Savour",
    description:
      "Let it drawdown fully, then pour into your favourite cup. Taste, adjust, and brew again tomorrow.",
    image: img("pourover", 0, "A finished cup of black coffee on a saucer with a biscuit"),
  },
];

export default function Home() {
  return (
    <>
      <Hero
        image={img("plantation", 2, "Sunlit leaves of an arabica coffee plant")}
        lot={featured[0]}
      />
      <IntroStatement />
      <FeaturedCollection products={featured} />
      <FindYourRoast products={PRODUCTS} />
      <CraftsmanshipStory image={img("roasting", 0, "An open drum coffee roaster in a small workshop")} />
      <BrewingExperience steps={brewingSteps} />
      <Testimonials testimonials={TESTIMONIALS} />
    </>
  );
}
