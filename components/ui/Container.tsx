import { cn } from "@/lib/utils";

const MAX_WIDTH = {
  md: "max-w-md",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
} as const;

interface ContainerProps {
  size?: keyof typeof MAX_WIDTH;
  as?: "div" | "section" | "article";
  className?: string;
  children: React.ReactNode;
}

export function Container({ size = "7xl", as: As = "div", className, children }: ContainerProps) {
  return <As className={cn("mx-auto px-5 md:px-8", MAX_WIDTH[size], className)}>{children}</As>;
}
