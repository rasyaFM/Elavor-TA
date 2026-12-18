"use client";

import { explainStatus } from "@/lib/http-error";
import { useCallback, useEffect, useState } from "react";

// Ambil data JSON dari API dashboard dengan state loading/error yang seragam.
export function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(!!url);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!url) return;
    setIsLoading(true);
    setError("");
    try {
      const res = await fetch(url);
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(explainStatus(res.status, json?.message));
      setData(json as T);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setIsLoading(false);
    }
  }, [url]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, isLoading, error, reload: load };
}

/** Kirim request JSON; mengembalikan pesan error (string) bila gagal, atau undefined bila sukses. */
export async function sendJson(url: string, method: string, body?: unknown): Promise<{ error?: string; json?: any }> {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) return { error: res.status === 401 ? explainStatus(401) : json?.message || "Permintaan gagal." };
    return { json };
  } catch {
    return { error: "Koneksi bermasalah. Coba lagi." };
  }
}
