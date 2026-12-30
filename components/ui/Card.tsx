import { cn } from "@/lib/utils";

const PADDING = { sm: "p-4", md: "p-5", lg: "p-6" } as const;

/** Exported for Framer Motion elements, which can't render through <Card>. */
export function cardStyles(padding: keyof typeof PADDING = "lg") {
  return cn("border border-border", PADDING[padding]);
}

interface CardProps {
  padding?: keyof typeof PADDING;
  as?: "div" | "li" | "aside";
  className?: string;
  children: React.ReactNode;
}

export function Card({ padding, as: As = "div", className, children }: CardProps) {
  return <As className={cn(cardStyles(padding), className)}>{children}</As>;
}
