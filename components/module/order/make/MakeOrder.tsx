"use client";

import OrderForm from "@/components/module/package/id/OrderForm";
import { Button } from "@/components/ui/button";
import { usePackageDetail } from "@/lib/hooks/use-package-detail";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React from "react";

// Memuat paket lalu menampilkan form pesanan. page.tsx hanya memanggil komponen ini.
export default function MakeOrder() {
  const params = useParams<{ id: string }>();
  const { data, isLoading, errorMessage } = usePackageDetail(params?.id);
  const { status } = useSession();

  // Pemesanan hanya untuk pengguna yang sudah punya akun dan login (dicek juga di server).
  if (status === "unauthenticated") {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-4xl bg-white p-10 text-center shadow-soft">
        <p className="font-display text-xl font-medium">Masuk untuk memesan</p>
        <p className="mt-2 text-sm text-ink/70">
          Pemesanan hanya tersedia untuk akun terdaftar agar transaksi dapat dipertanggungjawabkan.
        </p>
        <Button asChild variant="gold" className="mt-6">
          <Link href={`/login?callbackUrl=${encodeURIComponent(`/make-order/${params?.id ?? ""}`)}`}>
            Masuk
          </Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]" aria-busy="true">
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-3xl bg-mist" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-4xl bg-mist" />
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

  return <OrderForm data={data} />;
}
