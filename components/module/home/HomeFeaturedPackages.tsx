"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PackageCard from "@/components/ui/package-card";
import SectionHeaders from "@/components/sectionHeaders";
import { usePackages } from "@/lib/hooks/use-packages";

export default function HomeFeaturedPackages() {
  const { packages, isLoading, isError } = usePackages(6);

  return (
    <section aria-labelledby="paket-pilihan" className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div id="paket-pilihan">
          <SectionHeaders subHeader="Paket Terbaru" mainHeader="Paket Pilihan" align="left" />
        </div>
        <Link
          href="/package"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline-offset-4 hover:underline"
        >
          Lihat semua paket <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-3xl bg-mist" />
          ))}
        </div>
      ) : isError ? (
        <p className="rounded-3xl bg-white p-8 text-center text-sm text-ink/70 shadow-soft">
          Paket belum dapat dimuat. Coba muat ulang halaman beberapa saat lagi.
        </p>
      ) : packages.length === 0 ? (
        <p className="rounded-3xl bg-white p-8 text-center text-sm text-ink/70 shadow-soft">
          Belum ada paket yang tersedia.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} data={pkg} />
          ))}
        </div>
      )}
    </section>
  );
}
