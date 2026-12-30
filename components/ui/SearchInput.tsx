"use client";

import { useImperativeHandle, useLayoutEffect, useRef } from "react";
import { Search } from "lucide-react";

interface SearchInputProps {
  label: string;
  placeholder: string;
  onChange: (value: string) => void;
  ref?: React.Ref<HTMLInputElement>;
}

export function SearchInput({ label, placeholder, onChange, ref }: SearchInputProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!);

  // The box can be typed in before React starts on a slow phone. It is
  // uncontrolled so React leaves that text alone, and this picks it up.
  useLayoutEffect(() => {
    if (input.current?.value) onChange(input.current.value);
  }, [onChange]);

  return (
    <div className="relative w-full sm:w-auto">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted"
      />
      <input
        ref={input}
        type="search"
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full border border-control bg-background py-2 pl-9 pr-3 text-sm focus-visible:border-primary sm:w-56"
      />
    </div>
  );
}
