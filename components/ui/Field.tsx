import { cn } from "@/lib/utils";

/** The outline is 60% foreground, not --border: a form control's edge needs
 * 3:1 against the page (WCAG 1.4.11) and --border is only a hairline. */
export const controlClass =
  "w-full rounded-none border border-foreground/60 bg-background px-3.5 py-3 text-base text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary disabled:border-border disabled:bg-surface disabled:text-foreground-muted";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  minLength?: number;
  autoComplete?: string;
  /** Renders a textarea with this many rows. */
  rows?: number;
  className?: string;
}

export function Field({ label, value, onChange, rows, className, type = "text", ...rest }: FieldProps) {
  return (
    <label className={cn("block text-sm", className)}>
      <span className="font-medium text-foreground">{label}</span>
      {rows ? (
        <textarea
          rows={rows}
          value={value}
          required={rest.required}
          onChange={(e) => onChange(e.target.value)}
          className={cn(controlClass, "mt-1.5")}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(controlClass, "mt-1.5")}
          {...rest}
        />
      )}
    </label>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
      {children}
    </p>
  );
}
