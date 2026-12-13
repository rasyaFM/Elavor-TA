"use client";

import { Button } from "@/components/ui/button";
import { usePackageDetail } from "@/lib/hooks/use-package-detail";
import Link from "next/link";
import { useParams } from "next/navigation";
import React from "react";
import HeroPackage from "./HeroPackage";

// Memuat paket lalu menampilkan detail. page.tsx hanya memanggil komponen ini.
export default function PackageDetail() {
  const params = useParams<{ id: string }>();
  const { data, isLoading, errorMessage } = usePackageDetail(params?.id);

  if (isLoading) {
    return (
      <div className="grid gap-5 lg:grid-cols-2" aria-busy="true">
        <div className="aspect-[4/3] animate-pulse rounded-4xl bg-mist lg:min-h-[480px]" />
        <div className="min-h-[360px] animate-pulse rounded-4xl bg-mist" />
      </div>
    );
  }

  if (errorMessage || !data) {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-4xl bg-white p-10 text-center shadow-soft">
        <p className="font-display text-xl font-medium">{errorMessage || "Paket tidak ditemukan."}</p>
        <Button asChild className="mt-6">
          <Link href="/package">Kembali ke Katalog</Link>
        </Button>
      </div>
    );
  }

  return <HeroPackage data={data} />;
}
