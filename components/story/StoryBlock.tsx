import Image from "next/image";
import { cn } from "@/lib/utils";

interface StoryBlockProps {
  id: string;
  title: string;
  paragraphs: string[];
  image: { url: string; alt: string };
  /** Which side the photograph sits on, and its shape. */
  layout: "left" | "right" | "wide";
}

export function StoryBlock({ id, title, paragraphs, image, layout }: StoryBlockProps) {
  const wide = layout === "wide";
  return (
    <section id={id} className="scroll-mt-24 border-t border-border py-16 md:py-24">
      <div className="grid gap-10 md:grid-cols-12 md:gap-x-14">
        <div
          className={cn(
            "reveal relative overflow-hidden",
            wide ? "aspect-[4/3] md:col-span-12 md:aspect-[21/9]" : "aspect-[4/5] md:col-span-6",
            layout === "right" && "md:order-2 md:col-start-7"
          )}
        >
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes={wide ? "(min-width: 1280px) 1216px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
            className="object-cover"
          />
        </div>
        <div
          className={cn(
            wide
              ? "grid gap-6 md:col-span-12 md:grid-cols-12 md:gap-x-14"
              : "md:sticky md:top-28 md:col-span-6 md:self-start"
          )}
        >
          <h2
            className={cn(
              "text-balance font-display text-4xl leading-none tracking-tight-display md:text-6xl",
              wide && "md:col-span-6"
            )}
          >
            {title}
          </h2>
          <div
            className={cn(
              "max-w-prose space-y-5 text-lg leading-relaxed text-foreground-muted",
              wide ? "md:col-span-6" : "mt-8"
            )}
          >
            {paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
