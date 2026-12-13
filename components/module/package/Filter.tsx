"use client";

import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";

const getCategory = async (): Promise<ICategoryModel[]> => {
  try {
    const res = await fetch("/api/category");
    const data = await res.json();
    return Array.isArray(data?.category) ? data.category : [];
  } catch (error) {
    console.log(error);
    return [];
  }
};

type TProps = {
  /** "" = semua kategori */
  value: string;
  onChange: (value: string) => void;
};

// Chip kategori: di HP bisa digeser horizontal, di layar lebar membungkus
export default function FilterPack({ value, onChange }: Readonly<TProps>) {
  const [categories, setCategories] = useState<ICategoryModel[]>([]);

  useEffect(() => {
    getCategory().then(setCategories);
  }, []);

  const chip = (label: string, val: string) => {
    const active = value === val;
    return (
      <button
        key={label}
        type="button"
        onClick={() => onChange(val)}
        aria-pressed={active}
        className={cn(
          "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
          active
            ? "border-ink bg-ink text-canvas"
            : "border-ink/15 bg-white text-ink hover:border-ink/40"
        )}
      >
        {label}
      </button>
    );
  };

  return (
    <div
      role="group"
      aria-label="Filter kategori"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      {chip("Semua", "")}
      {categories.map((c) => chip(c.name, c.name))}
    </div>
  );
}
