import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  /** Names the item for screen readers, e.g. "Kenya Nyeri AA, 250g Bag". */
  item: string;
  size?: "sm" | "md";
}

export function QuantityStepper({ value, onChange, min = 1, max, item, size = "sm" }: QuantityStepperProps) {
  const button = cn(
    "disabled:cursor-not-allowed disabled:opacity-40",
    size === "md" ? "px-3 py-3" : "p-2"
  );
  return (
    <div className="inline-flex items-center border border-control">
      <button
        type="button"
        aria-label={`Decrease quantity of ${item}`}
        disabled={value <= min}
        onClick={() => onChange(Math.min(value - 1, Math.max(max, min)))}
        className={button}
      >
        <Minus size={14} />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${item}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
