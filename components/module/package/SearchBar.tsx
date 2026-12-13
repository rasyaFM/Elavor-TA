"use client";
import { Search } from "lucide-react";
import React, { useEffect, useState } from "react";

type TProps = {
  onSearch: (value: string) => void;
};

export default function SearchBar(props: Readonly<TProps>) {
  const [input, setInput] = useState("");
  const { onSearch } = props;

  useEffect(() => {
    onSearch(input);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-steel-deep"
        aria-hidden
      />
      <input
        type="search"
        name="search-package"
        aria-label="Cari paket"
        placeholder="Cari nama atau deskripsi paket..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="h-12 w-full rounded-full border-0 bg-white pl-12 pr-4 text-base text-ink shadow-soft placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-gold"
      />
    </div>
  );
}
