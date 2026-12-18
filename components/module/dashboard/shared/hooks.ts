"use client";

import { useEffect, useState } from "react";
import { useApi } from "./useApi";

export function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/** Peta id pemilik (organizer/admin) → nama, untuk kolom "Organizer" di tampilan admin. */
export function useOrganizerNames(enabled: boolean) {
  const { data } = useApi<{ accounts: { _id: string; name: string }[] }>(
    enabled ? "/api/admin/accounts?view=owners" : null
  );
  return Object.fromEntries((data?.accounts ?? []).map((a) => [a._id, a.name])) as Record<string, string>;
}
