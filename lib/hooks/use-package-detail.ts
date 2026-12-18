"use client";

import { useEffect, useState } from "react";

// Mengambil satu paket dari /api/package/[id]. Dipakai halaman detail & form order.
export function usePackageDetail(id?: string) {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const res = await fetch(`/api/package/${id}`);
        if (!res.ok) throw new Error("Gagal memuat detail paket.");
        const json = await res.json();
        if (!active) return;
        if (json?.packageDatas) setData(json.packageDatas);
        else setErrorMessage("Paket tidak ditemukan.");
      } catch (error) {
        console.error("Fetch package detail error:", error);
        if (active)
          setErrorMessage(error instanceof Error ? error.message : "Terjadi kesalahan sistem.");
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  return { data, isLoading, errorMessage };
}
