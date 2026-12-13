"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AssetImage from "@/components/ui/asset-image";
import { rupiah } from "@/lib/utils";
import { categoryName, usePackages } from "@/lib/hooks/use-packages";

// Kartu melayang di hero (sudut kanan-bawah di laptop, di bawah teks di HP)
export default function HeroFeaturedCard() {
  const { packages, isLoading } = usePackages(6);
  const [index, setIndex] = useState(0);

  if (isLoading) {
    return <div className="h-28 w-full max-w-sm animate-pulse rounded-3xl bg-canvas/10 lg:w-80" />;
  }
  if (packages.length === 0) return null;

  const current = packages[index % packages.length];
  const move = (step: number) =>
    setIndex((i) => (i + step + packages.length) % packages.length);

  return (
    <div className="w-full max-w-sm rounded-3xl bg-white p-3 text-ink shadow-lift lg:w-80">
      <div className="flex items-center gap-3">
        <Link href={`/package/${current._id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <AssetImage
            // ASSET: foto paket di kartu hero — otomatis dari data paket; fallback /no-image.png
            src={current.image ? `/uploads/${current.image}` : "/no-image.png"}
            alt=""
            label="Foto paket"
            sizes="80px"
            className="h-20 w-20 shrink-0 rounded-2xl"
          />
          <div className="min-w-0">
            <p className="text-xs text-steel-deep">{categoryName(current) || "Paket"}</p>
            <p className="truncate font-display font-medium">{current.name}</p>
            <p className="text-sm font-semibold">
              {typeof current.price === "number" ? rupiah(String(current.price)) : "—"}
            </p>
          </div>
        </Link>
      </div>

      {packages.length > 1 && (
        <div className="mt-3 flex items-center justify-between border-t border-mist pt-3">
          <span className="text-xs text-ink/60" aria-live="polite">
            {(index % packages.length) + 1} / {packages.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Paket sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-mist hover:bg-gold"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Paket berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-mist hover:bg-gold"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
