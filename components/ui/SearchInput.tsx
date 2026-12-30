import { Search } from "lucide-react";

interface SearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  ref?: React.Ref<HTMLInputElement>;
}

export function SearchInput({ label, placeholder, value, onChange, ref }: SearchInputProps) {
  return (
    <div className="relative w-full sm:w-auto">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
      />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full border border-control bg-background py-2 pl-9 pr-3 text-sm focus-visible:border-primary sm:w-56"
      />
    </div>
  );
}
