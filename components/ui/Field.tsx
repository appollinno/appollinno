import { cn } from "@/lib/utils";

const TONES = {
  default: {
    label: "text-foreground-muted",
    control:
      "border-border bg-transparent focus-visible:border-primary disabled:bg-surface disabled:text-foreground-muted",
  },
  inverse: {
    label: "text-cream/65",
    control: "border-cream/30 bg-transparent focus-visible:border-caramel",
  },
} as const;

type FieldProps = { label: string; tone?: keyof typeof TONES } & (
  | ({ as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>)
  | ({ as: "textarea" } & React.TextareaHTMLAttributes<HTMLTextAreaElement>)
);

export function Field({ label, tone = "default", as = "input", ...control }: FieldProps) {
  const Control = as as React.ElementType;
  const styles = TONES[tone];
  const classes = cn("mt-1 w-full border px-3 py-2 transition-colors", styles.control);

  return (
    <label className="block text-sm">
      <span className={styles.label}>{label}</span>
      <Control {...control} className={classes} />
    </label>
  );
}
