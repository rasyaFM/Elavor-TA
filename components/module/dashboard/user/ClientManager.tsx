"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import DataTable, { type TDataColumn } from "@/components/ui/data-table";
import PageHeader from "@/components/ui/page-header";
import { Plus } from "lucide-react";
import React, { useState } from "react";
import { useDebounced } from "../shared/hooks";
import Notice, { type TNotice } from "../shared/Notice";
import SearchField from "../shared/SearchField";
import { sendJson, useApi } from "../shared/useApi";
import AccountFormModal from "./AccountFormModal";

type TAccount = { _id: string; name: string; email: string; phone: string; status: "active" | "blocked"; createdAt?: string };

// Admin: kelola akun klien (pembeli jasa): tambah, ubah, blokir (sanksi), hapus.
export default function ClientManager() {
  const [q, setQ] = useState("");
  const query = useDebounced(q);
  const { data, isLoading, error, reload } = useApi<{ accounts: TAccount[] }>(`/api/admin/accounts?view=clients&q=${encodeURIComponent(query)}`);

  const [notice, setNotice] = useState<TNotice>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(undefined);
  const [blockTarget, setBlockTarget] = useState<TAccount | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TAccount | null>(null);

  const columns: TDataColumn<TAccount>[] = [
    { key: "name", header: "Klien", primary: true, cell: (a) => a.name },
    { key: "email", header: "Email", cell: (a) => a.email },
    { key: "phone", header: "Telepon", cell: (a) => a.phone || "-" },
    { key: "status", header: "Status", cell: (a) => (a.status === "blocked" ? <Badge tone="danger">Diblokir</Badge> : <Badge tone="success">Aktif</Badge>) },
    { key: "joined", header: "Bergabung", cell: (a) => (a.createdAt ? new Date(a.createdAt).toLocaleDateString("id-ID") : "-") },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Klien"
        description="Kelola akun pembeli jasa. Akun bermasalah dapat diblokir sehingga email dan teleponnya tidak bisa dipakai lagi."
        actions={<Button variant="gold" onClick={() => { setEditing(undefined); setFormOpen(true); }}><Plus className="h-4 w-4" aria-hidden /> Tambah Klien</Button>}
      />
      <SearchField label="Cari klien" placeholder="Cari nama, email, atau telepon…" value={q} onChange={setQ} />
      <Notice notice={notice} />

      <DataTable
        columns={columns}
        rows={data?.accounts ?? []}
        rowKey={(a) => a._id}
        loading={isLoading}
        error={error}
        emptyText="Tidak ada klien yang cocok."
        actions={(a) => (
          <>
            <Button size="sm" variant="outline" onClick={() => { setEditing(a); setFormOpen(true); }}>Ubah</Button>
            {a.status === "active" && <Button size="sm" variant="outline" onClick={() => setBlockTarget(a)}>Blokir</Button>}
            <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(a)}>Hapus</Button>
          </>
        )}
      />

      <AccountFormModal open={formOpen} onClose={() => setFormOpen(false)} account={editing} onSaved={(m) => { setNotice({ type: "ok", text: m }); reload(); }} />

      <ConfirmDialog
        open={!!blockTarget}
        title="Blokir klien"
        destructive
        confirmLabel="Blokir & masukkan blacklist"
        reasonLabel="Alasan sanksi"
        description={<p><b>{blockTarget?.name}</b> tidak akan bisa login atau memesan, dan email serta nomor teleponnya tidak dapat dipakai mendaftar lagi.</p>}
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
        title="Hapus klien"
        destructive
        confirmLabel="Hapus akun"
        description={<p>Akun <b>{deleteTarget?.name}</b> dihapus permanen. Ditolak bila klien masih memiliki pesanan aktif. Untuk menghukum pelanggaran, gunakan <b>Blokir</b> agar identitasnya tetap tercatat.</p>}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const { error: err } = await sendJson("/api/user", "DELETE", { _id: deleteTarget!._id });
          if (err) return err;
          setNotice({ type: "ok", text: "Akun dihapus." });
          setDeleteTarget(null);
          reload();
        }}
      />
    </div>
  );
}
