import { cn } from "@/lib/utils";

const TONES = {
  default: {
    label: "text-foreground-muted",
    control:
      "border-control bg-transparent focus-visible:border-primary disabled:bg-surface disabled:text-foreground-muted",
  },
  inverse: {
    label: "text-cream/65",
    control: "border-cream/45 bg-transparent focus-visible:border-caramel",
  },
} as const;

type FieldProps = { label: string; tone?: keyof typeof TONES } & (
  | ({ as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>)
  | ({ as: "textarea" } & React.TextareaHTMLAttributes<HTMLTextAreaElement>)
);

export function Field({ label, tone = "default", as = "input", ...control }: FieldProps) {
  const Control = as as React.ElementType;
  const styles = TONES[tone];
  // Browsers accept "   " as filled in and "a@b" as an email; the server doesn't.
  const type = "type" in control ? control.type : undefined;
  const rule =
    as !== "input"
      ? {}
      : type === "email"
        ? { pattern: "[^\\s@]+@[^\\s@]+\\.[^\\s@]+", title: "Enter an email like name@example.com" }
        : control.required && type !== "password"
          ? { pattern: ".*\\S.*", title: "This can't be blank" }
          : {};
  const classes = cn("mt-1 w-full border px-3 py-2 transition-colors", styles.control);

  return (
    <label className="block text-sm">
      <span className={styles.label}>{label}</span>
      <Control {...rule} {...control} className={classes} />
    </label>
  );
}
