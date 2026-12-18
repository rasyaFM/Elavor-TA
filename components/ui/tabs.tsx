"use client";

import { cn } from "@/lib/utils";
import React from "react";

export type TTab = { value: string; label: string; count?: number };

type TProps = { tabs: TTab[]; value: string; onChange: (value: string) => void; label: string };

export default function Tabs({ tabs, value, onChange, label }: Readonly<TProps>) {
  return (
    <div role="tablist" aria-label={label} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              active ? "border-ink bg-ink text-canvas" : "border-ink/15 bg-white text-ink hover:border-ink/40"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", active ? "bg-gold text-ink" : "bg-mist text-ink")}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
