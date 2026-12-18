"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import DataTable, { type TDataColumn } from "@/components/ui/data-table";
import PageHeader from "@/components/ui/page-header";
import Tabs from "@/components/ui/tabs";
import Link from "next/link";
import React, { useState } from "react";
import { useDebounced } from "../shared/hooks";
import Notice, { type TNotice } from "../shared/Notice";
import SearchField from "../shared/SearchField";
import { sendJson, useApi } from "../shared/useApi";

type TAccount = {
  _id: string; name: string; email: string; phone: string; status: "active" | "blocked";
  packages?: number; orders?: number; active?: number; createdAt?: string;
};
type TResponse = { accounts: TAccount[]; tabs: { requests: number; organizers: number; clients: number } };

// Admin: putuskan permintaan menjadi organizer, lalu kelola organizer (detail, blokir, hapus).
export default function OrganizerManager() {
  const [view, setView] = useState<"requests" | "organizers">("organizers");
  const [q, setQ] = useState("");
  const query = useDebounced(q);
  const { data, isLoading, error, reload } = useApi<TResponse>(`/api/admin/accounts?view=${view}&q=${encodeURIComponent(query)}`);

  const [notice, setNotice] = useState<TNotice>(null);
  const [blockTarget, setBlockTarget] = useState<TAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TAccount | null>(null);
  const [busyId, setBusyId] = useState("");

  const decide = async (account: TAccount, action: "approve" | "reject") => {
    setBusyId(account._id);
    setNotice(null);
    const { error: err, json } = await sendJson(`/api/admin/organizer/${account._id}`, "PUT", { action });
    setBusyId("");
    setNotice(err ? { type: "error", text: err } : { type: "ok", text: `${account.name}: ${json.message}` });
    reload();
  };

  const requestColumns: TDataColumn<TAccount>[] = [
    { key: "name", header: "Pemohon", primary: true, cell: (a) => a.name },
    { key: "email", header: "Email", cell: (a) => a.email },
    { key: "phone", header: "Telepon", cell: (a) => a.phone || "-" },
    { key: "status", header: "Status akun", cell: (a) => (a.status === "blocked" ? <Badge tone="danger">Diblokir</Badge> : <Badge tone="gold">Menunggu</Badge>) },
  ];

  const organizerColumns: TDataColumn<TAccount>[] = [
    { key: "name", header: "Organizer", primary: true, cell: (a) => a.name },
    { key: "contact", header: "Kontak", cell: (a) => (<><div>{a.email}</div><div className="text-xs text-ink/60">{a.phone || "-"}</div></>) },
    { key: "packages", header: "Produk", cell: (a) => a.packages ?? 0 },
    { key: "orders", header: "Order (aktif/total)", cell: (a) => `${a.active ?? 0} / ${a.orders ?? 0}` },
    { key: "status", header: "Status", cell: (a) => (a.status === "blocked" ? <Badge tone="danger">Diblokir</Badge> : <Badge tone="success">Aktif</Badge>) },
  ];

  const rows = data?.accounts ?? [];

  return (
    <div className="space-y-5">
      <PageHeader title="Organizer" description="Setujui calon organizer, pantau produk dan order mereka, atau beri sanksi bila terjadi pelanggaran." />

      <Tabs
        label="Tampilan organizer"
        value={view}
        onChange={(v) => { setView(v as "requests" | "organizers"); setNotice(null); }}
        tabs={[
          { value: "requests", label: "Permintaan", count: data?.tabs.requests },
          { value: "organizers", label: "Organizer Aktif", count: data?.tabs.organizers },
        ]}
      />
      <SearchField label="Cari akun" placeholder="Cari nama, email, atau telepon…" value={q} onChange={setQ} />
      <Notice notice={notice} />

      {view === "requests" ? (
        <DataTable
          columns={requestColumns}
          rows={rows}
          rowKey={(a) => a._id}
          loading={isLoading}
        error={error}
          emptyText="Tidak ada permintaan menjadi organizer."
          actions={(a) => (
            <>
              <Button size="sm" variant="gold" disabled={busyId === a._id || a.status === "blocked"} onClick={() => decide(a, "approve")}>Setujui</Button>
              <Button size="sm" variant="outline" disabled={busyId === a._id} onClick={() => decide(a, "reject")}>Tolak</Button>
            </>
          )}
        />
      ) : (
        <DataTable
          columns={organizerColumns}
          rows={rows}
          rowKey={(a) => a._id}
          loading={isLoading}
        error={error}
          emptyText="Belum ada organizer."
          actions={(a) => (
            <>
              <Button size="sm" variant="default" asChild><Link href={`/dashboard/organizer/${a._id}`}>Detail</Link></Button>
              {a.status === "active" && <Button size="sm" variant="outline" onClick={() => setBlockTarget(a)}>Blokir</Button>}
              <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(a)}>Hapus</Button>
            </>
          )}
        />
      )}

      <ConfirmDialog
        open={!!blockTarget}
        title="Blokir organizer"
        destructive
        confirmLabel="Blokir & masukkan blacklist"
        reasonLabel="Alasan sanksi"
        description={
          <p>
            <b>{blockTarget?.name}</b> tidak akan bisa login atau menerima pesanan, produknya disembunyikan dari katalog, dan
            email serta nomor teleponnya tidak dapat dipakai mendaftar lagi.
          </p>
        }
        onClose={() => setBlockTarget(null)}
        onConfirm={async ({ reason }) => {
          const { error: err } = await sendJson("/api/blacklist", "POST", { userId: blockTarget!._id, reason });
          if (err) return err;
          setNotice({ type: "ok", text: `${blockTarget!.name} diblokir.` });
          setBlockTarget(null);
          reload();
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Hapus organizer"
        destructive
        confirmLabel="Hapus organizer"
        reasonLabel="Alasan sanksi"
        checkboxLabel="Sekaligus masukkan email & telepon ke blacklist"
        description={
          <p>
            Akun <b>{deleteTarget?.name}</b> dan seluruh produknya akan dihapus permanen. Riwayat pesanan tetap tersimpan.
            Penghapusan ditolak bila masih ada pesanan aktif.
          </p>
        }
        onClose={() => setDeleteTarget(null)}
        onConfirm={async ({ reason, checked }) => {
          const { error: err } = await sendJson(`/api/admin/organizer/${deleteTarget!._id}`, "DELETE", { blacklist: checked, reason });
          if (err) return err;
          setNotice({ type: "ok", text: `${deleteTarget!.name} dihapus.` });
          setDeleteTarget(null);
          reload();
        }}
      />
    </div>
  );
}
