"use client";

import { useEffect, useState } from "react";

export type TPackage = {
  _id: string;
  name: string;
  description?: string;
  price?: number;
  image?: string;
  category?: { id?: number | string; name?: string } | string;
};

// Cache di level modul: beberapa komponen beranda memanggil hook ini,
// tetapi request ke /api/package cukup sekali per halaman.
const cache = new Map<number, Promise<TPackage[]>>();

function load(limit: number): Promise<TPackage[]> {
  if (!cache.has(limit)) {
    const request = fetch(`/api/package?page=1&limit=${limit}`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal memuat paket");
        return res.json();
      })
      .then((data) => (Array.isArray(data?.packageDatas) ? data.packageDatas : []))
      .catch((error) => {
        cache.delete(limit); // izinkan retry saat remount
        throw error;
      });
    cache.set(limit, request);
  }
  return cache.get(limit)!;
}

export function usePackages(limit = 6) {
  const [packages, setPackages] = useState<TPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let active = true;
    load(limit)
      .then((data) => active && setPackages(data))
      .catch(() => active && setIsError(true))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [limit]);

  return { packages, isLoading, isError };
}

export function categoryName(pkg: TPackage): string {
  return typeof pkg.category === "string" ? pkg.category : pkg.category?.name ?? "";
}
