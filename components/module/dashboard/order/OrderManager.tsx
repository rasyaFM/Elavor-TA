"use client";

import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/badge";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import DataTable, { type TDataColumn } from "@/components/ui/data-table";
import PageHeader from "@/components/ui/page-header";
import Tabs from "@/components/ui/tabs";
import { STATUS_LABEL, type TOrderStatus } from "@/lib/order-status";
import { rupiah } from "@/lib/utils";
import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useMemo, useState } from "react";
import { useOrganizerNames } from "../shared/hooks";
import Notice, { type TNotice } from "../shared/Notice";
import { sendJson, useApi } from "../shared/useApi";

type TProps = { organizerId?: string; embedded?: boolean };

const FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "Requested", label: STATUS_LABEL.Requested },
  { value: "Accepted", label: "Menunggu Pembayaran" },
  { value: "Paid", label: STATUS_LABEL.Paid },
  { value: "Completed", label: STATUS_LABEL.Completed },
  { value: "closed", label: "Ditolak / Dibatalkan" },
];

// Daftar order. Organizer: hanya miliknya. Admin: semua (bisa disaring per organizer).
// Server menentukan cakupan data; di sini hanya tampilan.
export default function OrderManager({ organizerId, embedded }: Readonly<TProps>) {
  const { data: session, status } = useSession();
  const isAdmin = (session?.user as IUserSession | undefined)?.role === "admin";

  const url = status !== "authenticated" ? null : organizerId ? `/api/order?id=${organizerId}` : "/api/order";
  const { data, isLoading, error, reload } = useApi<{ orderDatas: any[] }>(url);
  const names = useOrganizerNames(isAdmin && !organizerId);

  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState<TNotice>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const all = data?.orderDatas ?? [];
  const rows = useMemo(
    () =>
      all.filter((o) =>
        filter === "all" ? true : filter === "closed" ? ["Rejected", "Decline", "Cancelled"].includes(o.status) : o.status === filter
      ),
    [all, filter]
  );
  const count = (value: string) =>
    value === "all" ? all.length : all.filter((o) => (value === "closed" ? ["Rejected", "Decline", "Cancelled"].includes(o.status) : o.status === value)).length;

  const columns: TDataColumn<any>[] = [
    { key: "package", header: "Paket", primary: true, cell: (o) => o.package?.name },
    { key: "customer", header: "Klien", cell: (o) => o.profile?.name },
    { key: "time", header: "Tanggal acara", cell: (o) => (o.time ? new Date(o.time).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-") },
    { key: "total", header: "Total", cell: (o) => rupiah(String(o.totalPrice)) },
    { key: "status", header: "Status", cell: (o) => <OrderStatusBadge status={o.status} /> },
    ...(isAdmin && !organizerId ? [{ key: "org", header: "Organizer", cell: (o: any) => names[o.organizerId] ?? (Object.keys(names).length ? "Tidak diketahui" : "-") }] : []),
  ];

  return (
    <div className="space-y-5">
      {!embedded && (
        <PageHeader
          title={isAdmin ? "Semua Order" : "Order Masuk"}
          description={isAdmin ? "Pantau transaksi seluruh organizer." : "Terima atau tolak pesanan, lalu pantau pembayarannya."}
        />
      )}
      <Tabs
        label="Filter status order"
        value={filter}
        onChange={setFilter}
        tabs={FILTERS.map((f) => ({ ...f, count: count(f.value) }))}
      />
      <Notice notice={notice} />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(o) => o._id}
        loading={isLoading || status === "loading"}
        error={error}
        emptyText="Tidak ada pesanan pada filter ini."
        actions={(o) => (
          <>
            <Button size="sm" asChild><Link href={`/order/${o._id}`}>Detail</Link></Button>
            {isAdmin && <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(o)}>Hapus</Button>}
          </>
        )}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Hapus pesanan"
        destructive
        confirmLabel="Hapus permanen"
        description={<p>Pesanan <b>{deleteTarget?.package?.name}</b> milik <b>{deleteTarget?.profile?.name}</b> dihapus permanen. Pesanan yang sudah ada pembayaran tidak bisa dihapus (gunakan status Dibatalkan).</p>}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const { error: err } = await sendJson("/api/order", "DELETE", { _id: deleteTarget._id });
          if (err) return err;
          setNotice({ type: "ok", text: "Pesanan dihapus." });
          setDeleteTarget(null);
          reload();
        }}
      />
    </div>
  );
}
