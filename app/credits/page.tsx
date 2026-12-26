import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { allCreditedImages } from "@/lib/data/images";

export const metadata: Metadata = {
  title: "Image Credits",
  description: "Attribution for the Wikimedia Commons photography used across Appollo Coffee Shop.",
};

export default function CreditsPage() {
  const images = allCreditedImages();

  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-28 md:px-8 md:pt-36">
      <PageHeader title="Image Credits" />
      <p className="mt-8 max-w-prose text-lg leading-relaxed text-foreground-muted">
        Every photograph on this site is real, licensed coffee photography
        from{" "}
        <a
          href="https://commons.wikimedia.org"
          target="_blank"
          rel="noreferrer noopener"
          className="underline"
        >
          Wikimedia Commons
        </a>
        , credited below as required by their Creative Commons licenses.
        See{" "}
        <a
          href="https://github.com/appollinno/appollinno/blob/claude/appollo-coffee-shop-bicqnc/docs/IMAGE_SOURCING.md"
          className="underline"
        >
          docs/IMAGE_SOURCING.md
        </a>{" "}
        for how these were sourced.
      </p>

      <ul className="mt-10 grid border-t border-border md:grid-cols-2 md:gap-x-14">
        {images.map((img) => (
          <li key={img.path} className="flex items-center justify-between gap-4 border-b border-border py-3 text-sm">
            <span className="min-w-0 break-words text-foreground-muted">{img.artist || "Unknown"}</span>
            <span className="shrink-0 text-right">
              <a href={img.source} target="_blank" rel="noreferrer noopener" className="underline">
                {img.license}
              </a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
