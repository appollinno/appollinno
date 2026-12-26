"use client";

import { Heart } from "lucide-react";
import { useSavedStore } from "@/lib/store/saved";
import { cn } from "@/lib/utils";

export function SaveButton({ productId }: { productId: string }) {
  const isSaved = useSavedStore((s) => s.isSaved(productId));
  const toggle = useSavedStore((s) => s.toggle);

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-pressed={isSaved}
      className="mt-3 flex min-h-11 items-center gap-2 text-sm text-foreground-muted hover:text-foreground"
    >
      <Heart size={16} aria-hidden="true" className={cn(isSaved && "fill-accent text-accent")} />
      {isSaved ? "Saved" : "Save for later"}
    </button>
  );
}
