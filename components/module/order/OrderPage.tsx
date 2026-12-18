"use client";

import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import OrderDetails from "./OrderDetails";

// Memuat satu pesanan lalu menampilkan OrderDetails. page.tsx hanya memanggil komponen ini.
export default function OrderPage() {
  const { data: session, status } = useSession();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorDetail, setErrorDetail] = useState("");

  useEffect(() => {
    if (!id) return;
    (async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const res = await fetch(`/api/order/${id}`);
        if (!res.ok) {
          const body = await res.clone().json().catch(() => null);
          setErrorDetail(`HTTP ${res.status}${body?.message ? ` — ${body.message}` : ""}`);
          throw new Error(
            res.status === 403
              ? "Anda tidak memiliki akses ke pesanan ini."
              : res.status === 404
              ? "Pesanan tidak ditemukan."
              : "Gagal memuat detail pesanan."
          );
        }
        const data = await res.json();
        if (data?.orderDatas) setOrder(data.orderDatas);
        else setErrorMessage("Data pesanan tidak ditemukan.");
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan sistem.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [id]);

  if (isLoading || status === "loading") {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]" aria-busy="true">
        <div className="space-y-5">
          <div className="h-48 animate-pulse rounded-3xl bg-mist" />
          <div className="h-56 animate-pulse rounded-3xl bg-mist" />
        </div>
        <div className="h-72 animate-pulse rounded-3xl bg-mist" />
      </div>
    );
  }

  if (errorMessage || !order) {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-4xl bg-white p-10 text-center shadow-soft">
        <p className="font-display text-xl font-medium">{errorMessage || "Pesanan tidak ditemukan."}</p>
        {errorDetail && <p className="mt-2 text-xs text-ink/50">Kode: {errorDetail} · ID: {id}</p>}
        <Button asChild className="mt-6"><Link href="/">Kembali ke Beranda</Link></Button>
      </div>
    );
  }

  return <OrderDetails userInfo={session?.user} data={order} />;
}
