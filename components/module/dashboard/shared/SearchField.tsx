import { Search } from "lucide-react";
import React from "react";

type TProps = { value: string; onChange: (v: string) => void; placeholder: string; label: string };

export default function SearchField({ value, onChange, placeholder, label }: Readonly<TProps>) {
  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-deep" aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-full border border-ink/15 bg-white pl-10 pr-4 text-sm placeholder:text-ink/40 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/50"
      />
    </div>
  );
}
