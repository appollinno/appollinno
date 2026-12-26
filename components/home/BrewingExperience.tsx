"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Step {
  title: string;
  description: string;
  image: { url: string; alt: string };
}

/** On wide screens the photograph stays put and changes with the step being
 * read. On small screens each step simply carries its own photograph. */
export function BrewingExperience({ steps }: { steps: Step[] }) {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? []);
    // A band across the middle of the viewport: whichever step crosses it is
    // the one being read, in either scroll direction.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(items.indexOf(entry.target));
        }
      },
      { rootMargin: "-49% 0px -49% 0px" }
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="bg-charcoal text-cream">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-4xl leading-none tracking-tight-display md:text-6xl">
            The Brewing Experience
          </h2>
          <Link
            href="/journal?category=Brewing+Guides"
            className="border-b border-cream pb-1 font-semibold hover:border-caramel hover:text-caramel"
          >
            All brewing guides
          </Link>
        </div>

        <div className="mt-12 md:grid md:grid-cols-12 md:gap-16">
          <div className="hidden md:col-span-6 md:block">
            <div className="sticky top-24 h-[calc(100vh-8rem)] max-h-[44rem] overflow-hidden">
              {steps.map((step, i) => (
                <Image
                  key={step.title}
                  src={step.image.url}
                  alt={i === active ? step.image.alt : ""}
                  fill
                  sizes="50vw"
                  className={cn(
                    "object-cover transition-opacity duration-500",
                    i === active ? "opacity-100" : "opacity-0"
                  )}
                />
              ))}
            </div>
          </div>

          <ol ref={listRef} className="space-y-16 md:col-span-6 md:space-y-0">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col justify-center md:min-h-[70vh]">
                <div className="relative mb-6 aspect-[4/3] overflow-hidden md:hidden">
                  <Image src={step.image.url} alt={step.image.alt} fill sizes="100vw" className="object-cover" />
                </div>
                <p className="data-figures font-display text-xl text-caramel">
                  {i + 1} of {steps.length}
                </p>
                <h3 className="mt-3 font-display text-4xl tracking-tight-display md:text-5xl">
                  {step.title}
                </h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-cream/80">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
