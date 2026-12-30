interface FilterChipsProps {
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}

export function FilterChips({ options, value, onChange }: FilterChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`border px-4 py-2 text-sm font-medium transition-colors ${
            value === option
              ? "border-primary bg-primary text-primary-foreground"
              : "border-control text-foreground-muted hover:text-foreground"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
