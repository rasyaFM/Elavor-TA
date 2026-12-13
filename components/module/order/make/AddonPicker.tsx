import { cn, rupiah } from "@/lib/utils";
import React from "react";
import type { TAddon } from "./types";

type TProps = {
  addons: TAddon[];
  selected: Set<string>;
  onToggle: (key: string) => void;
};

// Pilih add-on bawaan paket (bisa dicentang dan dibatalkan kapan saja)
export default function AddonPicker({ addons, selected, onToggle }: Readonly<TProps>) {
  if (addons.length === 0) {
    return <p className="text-sm text-ink/60">Paket ini belum memiliki add-ons. Anda tetap bisa mengajukan permintaan sendiri di bawah.</p>;
  }
  return (
    <ul className="space-y-2">
      {addons.map((addon) => {
        const checked = selected.has(addon.key);
        return (
          <li key={addon.key}>
            <label
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors",
                checked ? "border-ink bg-canvas" : "border-mist hover:border-ink/30"
              )}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggle(addon.key)}
                className="h-5 w-5 shrink-0 accent-ink"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink">{addon.name}</span>
                {addon.description && (
                  <span className="block text-xs text-ink/60">{addon.description}</span>
                )}
              </span>
              <span className="shrink-0 text-sm font-semibold text-ink">+ {rupiah(String(addon.price))}</span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}
