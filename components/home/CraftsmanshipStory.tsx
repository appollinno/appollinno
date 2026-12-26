import Image from "next/image";
import Link from "next/link";

interface CraftsmanshipStoryProps {
  image: { url: string; alt: string };
}

const PRACTICE = [
  { term: "Batch size", detail: "Under 12kg" },
  { term: "Roasting", detail: "Several times a week" },
  { term: "Profile", detail: "Set per origin" },
];

export function CraftsmanshipStory({ image }: CraftsmanshipStoryProps) {
  return (
    <section className="grid md:grid-cols-2">
      <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[46rem]">
        <Image
          src={image.url}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col justify-center px-5 py-20 md:max-w-[40rem] md:px-16">
        <h2 className="text-balance font-display text-4xl leading-[1.02] tracking-tight-display md:text-6xl">
          Roasted in small batches, never rushed
        </h2>
        <p className="mt-8 leading-relaxed text-foreground-muted">
          Every lot we roast is profiled individually — charge temperature,
          airflow, and drop point tuned to that specific origin&apos;s density
          and moisture. What ships is never more than a few days off the drum.
        </p>
        <p className="mt-4 leading-relaxed text-foreground-muted">
          It&apos;s slower, and more expensive, than roasting in bulk. We think
          the cup is worth it.
        </p>
        <dl className="mt-10 border-t border-border">
          {PRACTICE.map((row) => (
            <div key={row.term} className="flex justify-between gap-6 border-b border-border py-3">
              <dt className="text-foreground-muted">{row.term}</dt>
              <dd className="text-right font-medium">{row.detail}</dd>
            </div>
          ))}
        </dl>
        <Link
          href="/our-story"
          className="mt-10 self-start border-b border-foreground pb-1 font-semibold hover:border-accent hover:text-accent"
        >
          Read our full story
        </Link>
      </div>
    </section>
  );
}
