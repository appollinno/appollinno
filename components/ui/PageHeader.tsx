import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  intro?: React.ReactNode;
  className?: string;
}

/** The ruled page opening shared by every inner route. */
export function PageHeader({ eyebrow, title, intro, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "grid gap-6 border-b border-border pb-10 md:grid-cols-12 md:items-end md:gap-8 md:pb-14",
        className
      )}
    >
      <div className={intro ? "md:col-span-8" : "md:col-span-12"}>
        {eyebrow && <p className="micro-label mb-4 text-accent">{eyebrow}</p>}
        <h1 className="text-balance font-display text-5xl leading-[0.95] tracking-tight-display md:text-7xl">
          {title}
        </h1>
      </div>
      {intro && (
        <div className="max-w-md leading-relaxed text-foreground-muted md:col-span-4">
          {intro}
        </div>
      )}
    </header>
  );
}
