import { cn, rupiah } from "@/lib/utils";
import React from "react";

type TProps = {
  value: number;
  total: number;
  onChange: (value: number) => void;
};

const options = [
  { value: 1, label: "1x", note: "Bayar sekali" },
  { value: 2, label: "2x", note: "Dua termin" },
  { value: 3, label: "3x", note: "Tiga termin" },
];

// Pilih jumlah pembayaran (termin). Nominal per pembayaran = total / jumlah termin.
export default function PaymentTerms({ value, total, onChange }: Readonly<TProps>) {
  return (
    <fieldset>
      <legend className="sr-only">Jumlah pembayaran</legend>
      <div className="grid grid-cols-3 gap-3">
        {options.map((opt) => {
          const checked = value === opt.value;
          return (
            <label
              key={opt.value}
              className={cn(
                "cursor-pointer rounded-2xl border p-3 text-center transition-colors sm:p-4",
                checked ? "border-ink bg-canvas" : "border-mist hover:border-ink/30"
              )}
            >
              <input
                type="radio"
                name="numberOfPayment"
                value={opt.value}
                checked={checked}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              <span className="block font-display text-xl font-medium">{opt.label}</span>
              <span className="block text-xs text-ink/60">{opt.note}</span>
              <span className="mt-2 block text-xs font-semibold text-ink">
                {rupiah(String(Math.round(total / opt.value)))}
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-ink/60">Nominal di bawah tiap pilihan adalah jumlah per pembayaran.</p>
    </fieldset>
  );
}
