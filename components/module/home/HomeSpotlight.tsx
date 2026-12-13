"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AssetImage from "@/components/ui/asset-image";
import { rupiah } from "@/lib/utils";
import { categoryName, usePackages } from "@/lib/hooks/use-packages";

// Paket sorotan (paket pertama dari API) + foto besar di sampingnya
export default function HomeSpotlight() {
  const { packages } = usePackages(6);
  const pkg = packages[0];

  return (
    <section aria-label="Paket sorotan" className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 md:gap-6">
      <div className="flex flex-col justify-between rounded-4xl bg-steel-deep p-6 text-canvas sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Paket Sorotan</p>
          <h2 className="mt-2 font-display text-3xl font-light sm:text-4xl">Pilihan Minggu Ini</h2>
        </div>

        {pkg ? (
          <Link
            href={`/package/${pkg._id}`}
            className="group mt-8 flex items-center gap-4 rounded-3xl bg-white p-3 text-ink shadow-lift"
          >
            <AssetImage
              // ASSET: foto paket sorotan — otomatis dari data paket; fallback /no-image.png
              src={pkg.image ? `/uploads/${pkg.image}` : "/no-image.png"}
              alt=""
              label="Foto paket"
              sizes="128px"
              className="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-steel-deep">{categoryName(pkg) || "Paket"}</p>
              <p className="truncate font-display text-lg font-medium">{pkg.name}</p>
              <p className="font-semibold">
                {typeof pkg.price === "number" ? rupiah(String(pkg.price)) : "—"}
              </p>
            </div>
            <span
              aria-hidden
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-canvas group-hover:bg-gold group-hover:text-ink"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        ) : (
          <div className="mt-8 h-32 animate-pulse rounded-3xl bg-canvas/10" />
        )}
      </div>

      <AssetImage
        // ASSET: foto besar di samping paket sorotan — rasio 4:3 (di HP 1:1), min 1200×1000px → /public/home/spotlight.jpg
        src={undefined}
        alt=""
        label="Foto sorotan 1200×1000"
        sizes="(min-width:768px) 50vw, 100vw"
        className="min-h-[300px] rounded-4xl"
      />
    </section>
  );
}
