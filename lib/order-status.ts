// Alur status pesanan — SATU sumber kebenaran untuk server (API) dan UI.
//
//   Requested ──(organizer)──► Accepted ──(semua termin lunas, otomatis)──► Paid ──(organizer)──► Completed
//       │                          │
//       ├─(organizer)► Rejected    └─(klien/organizer/admin, selama belum ada pembayaran)► Cancelled
//       └─(klien)────► Cancelled
//
// Pembayaran hanya dibuka setelah organizer menerima pesanan (Accepted).
// "Decline" adalah status lama (setara Rejected); dibiarkan di enum agar data lama tetap terbaca.

export type TOrderStatus =
  | "Requested"
  | "Accepted"
  | "Rejected"
  | "Decline"
  | "Paid"
  | "Completed"
  | "Cancelled";

export type TActorRole = "klien" | "organizer" | "admin";

/** Perubahan status yang boleh dilakukan organizer (pemilik pesanan) */
const ORGANIZER: Record<string, TOrderStatus[]> = {
  Requested: ["Accepted", "Rejected"],
  Accepted: ["Cancelled"],
  Paid: ["Completed"],
};

/** Perubahan status yang boleh dilakukan klien (pemesan) */
const CLIENT: Record<string, TOrderStatus[]> = {
  Requested: ["Cancelled"],
  Accepted: ["Cancelled"],
};

export const STATUS_LABEL: Record<TOrderStatus, string> = {
  Requested: "Menunggu Konfirmasi",
  Accepted: "Diterima — Menunggu Pembayaran",
  Rejected: "Ditolak",
  Decline: "Ditolak",
  Paid: "Lunas",
  Completed: "Selesai",
  Cancelled: "Dibatalkan",
};

export const ACTION_LABEL: Partial<Record<TOrderStatus, string>> = {
  Accepted: "Terima Pesanan",
  Rejected: "Tolak Pesanan",
  Completed: "Tandai Selesai",
  Cancelled: "Batalkan Pesanan",
};

/** Pembatalan tidak boleh jika sudah ada termin yang dibayar (butuh proses refund manual). */
export function allowedNextStatuses(
  role: TActorRole,
  current: string,
  hasPaidTransaction: boolean
): TOrderStatus[] {
  const table: Record<string, TOrderStatus[]> =
    role === "klien"
      ? CLIENT
      : role === "organizer"
      ? ORGANIZER
      : // admin: gabungan hak organizer dan klien
        Object.fromEntries(
          Array.from(new Set([...Object.keys(ORGANIZER), ...Object.keys(CLIENT)])).map((k) => [
            k,
            Array.from(new Set([...(ORGANIZER[k] ?? []), ...(CLIENT[k] ?? [])])),
          ])
        );
  const next = table[current] ?? [];
  return hasPaidTransaction ? next.filter((s) => s !== "Cancelled") : next;
}

export function hasPaid(transaction: unknown): boolean {
  return Array.isArray(transaction) && transaction.some((t: any) => t?.status === "Paid");
}

/** Pembayaran termin hanya dibuka saat pesanan sudah diterima organizer. */
export function isPayable(status: string): boolean {
  return status === "Accepted";
}
