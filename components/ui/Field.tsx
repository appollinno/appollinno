import { useId } from "react";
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

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  tone?: keyof typeof TONES;
} & (
  | ({ as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>)
  | ({ as: "textarea" } & React.TextareaHTMLAttributes<HTMLTextAreaElement>)
  | ({ as: "select"; options: readonly string[] } & React.SelectHTMLAttributes<HTMLSelectElement>)
);

export function Field({ label, hint, error, tone = "default", as = "input", ...rest }: FieldProps) {
  const noteId = useId();
  const Control = as as React.ElementType;
  const styles = TONES[tone];
  const { options, ...control } = rest as typeof rest & { options?: readonly string[] };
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
  const note = error ?? hint;

  return (
    <div className="text-sm">
      <label className="block">
        <span className={styles.label}>{label}</span>
        <Control
          {...rule}
          {...control}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={cn(
            "mt-1 w-full border px-3 py-2 transition-colors",
            styles.control,
            as === "select" && "bg-background",
            error && "!border-danger"
          )}
        >
          {options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Control>
      </label>
      {note && (
        <p id={noteId} className={cn("mt-1 text-xs", error ? "text-danger" : styles.label)}>
          {note}
        </p>
      )}
    </div>
  );
}
