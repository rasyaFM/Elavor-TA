import AssetImage from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { rupiah } from "@/lib/utils";
import React from "react";
import type { TAddon, TRequestItem } from "./types";

type TProps = {
  data: any;
  addons: TAddon[];
  requests: TRequestItem[];
  total: number;
  numberOfPayment: number;
  isSubmitting: boolean;
  error: string;
};

// Ringkasan biaya + tombol kirim (berada di dalam <form> OrderForm)
export default function OrderSummary({ data, addons, requests, total, numberOfPayment, isSubmitting, error }: Readonly<TProps>) {
  return (
    <aside aria-label="Ringkasan pesanan" className="rounded-4xl bg-ink p-6 text-canvas shadow-lift sm:p-7">
      <div className="flex items-center gap-4">
        <AssetImage
          // ASSET: foto paket di ringkasan — otomatis dari data paket; fallback /no-image.png
          src={data.image ? `/uploads/${data.image}` : "/no-image.png"}
          alt=""
          label="Foto paket"
          sizes="64px"
          className="h-16 w-16 shrink-0 rounded-2xl"
        />
        <div className="min-w-0">
          <p className="text-xs text-gold">{data.category?.name ?? "Paket"}</p>
          <p className="truncate font-display text-lg font-medium">{data.name}</p>
        </div>
      </div>

      <dl className="mt-6 space-y-2 border-t border-canvas/15 pt-5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-canvas/70">Harga paket</dt>
          <dd className="font-medium">{rupiah(String(data.price))}</dd>
        </div>
        {[...addons, ...requests].map((item: any) => (
          <div key={item.key ?? `r-${item.id}`} className="flex justify-between gap-3">
            <dt className="min-w-0 truncate text-canvas/70">{item.name}</dt>
            <dd className="shrink-0 font-medium">{rupiah(String(item.price))}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-canvas/15 pt-5">
        <span className="text-sm text-canvas/70">Total</span>
        <span className="font-display text-3xl font-semibold text-gold">{rupiah(String(total))}</span>
      </div>
      <p className="mt-1 text-right text-xs text-canvas/60">
        {numberOfPayment}x pembayaran @ {rupiah(String(Math.round(total / numberOfPayment)))}
      </p>

      {error && (
        <p role="alert" className="mt-5 rounded-2xl bg-danger/20 px-4 py-3 text-sm text-canvas">
          {error}
        </p>
      )}

      <Button type="submit" variant="gold" size="lg" className="mt-6 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Memproses..." : "Buat Pesanan"}
      </Button>
      <p className="mt-3 text-center text-xs text-canvas/60">
        Setelah pesanan dibuat, Anda akan diarahkan ke halaman detail pesanan.
      </p>
    </aside>
  );
}
