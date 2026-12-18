"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import DataTable, { type TDataColumn } from "@/components/ui/data-table";
import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import { Textarea } from "@/components/ui/select";
import { Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useDebounced } from "../shared/hooks";
import Notice, { type TNotice } from "../shared/Notice";
import SearchField from "../shared/SearchField";
import { sendJson, useApi } from "../shared/useApi";

type TEntry = { _id: string; name?: string; role?: string; email?: string; phone?: string; reason: string; createdAt?: string };

const roleLabel: Record<string, string> = { organizer: "Organizer", klien: "Klien" };

// Admin: daftar sanksi. Email & telepon di sini tidak bisa dipakai lagi untuk daftar, login, ubah profil, atau memesan.
export default function BlacklistManager() {
  const [q, setQ] = useState("");
  const query = useDebounced(q);
  const { data, isLoading, error, reload } = useApi<{ entries: TEntry[] }>(`/api/blacklist?q=${encodeURIComponent(query)}`);

  const [notice, setNotice] = useState<TNotice>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<TEntry | null>(null);

  const columns: TDataColumn<TEntry>[] = [
    {
      key: "who",
      header: "Identitas",
      primary: true,
      cell: (e) => (
        <span className="flex flex-wrap items-center gap-2">
          {e.name || "Entri manual"}
          {e.role && <Badge tone="steel">{roleLabel[e.role] ?? e.role}</Badge>}
        </span>
      ),
    },
    { key: "email", header: "Email", cell: (e) => e.email || "-" },
    { key: "phone", header: "Telepon", cell: (e) => (e.phone ? `+${e.phone}` : "-") },
    { key: "reason", header: "Alasan", className: "max-w-xs", cell: (e) => <span className="line-clamp-2">{e.reason}</span> },
    { key: "date", header: "Tanggal", cell: (e) => (e.createdAt ? new Date(e.createdAt).toLocaleDateString("id-ID") : "-") },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Blacklist"
        description="Identitas yang disanksi tidak dapat digunakan kembali, termasuk variasi penulisan nomor telepon dan alamat Gmail (titik, +tag)."
        actions={<Button variant="gold" onClick={() => setAddOpen(true)}><Plus className="h-4 w-4" aria-hidden /> Tambah Manual</Button>}
      />
      <SearchField label="Cari blacklist" placeholder="Cari nama, email, telepon, atau alasan…" value={q} onChange={setQ} />
      <Notice notice={notice} />

      <DataTable
        columns={columns}
        rows={data?.entries ?? []}
        rowKey={(e) => e._id}
        loading={isLoading}
        error={error}
        emptyText="Blacklist kosong."
        actions={(e) => <Button size="sm" variant="outline" onClick={() => setRevokeTarget(e)}>Cabut Sanksi</Button>}
      />

      <AddManualModal open={addOpen} onClose={() => setAddOpen(false)} onSaved={() => { setNotice({ type: "ok", text: "Ditambahkan ke blacklist." }); reload(); }} />

      <ConfirmDialog
        open={!!revokeTarget}
        title="Cabut sanksi"
        confirmLabel="Cabut sanksi"
        description={<p>Email/telepon <b>{revokeTarget?.email || revokeTarget?.phone}</b> dapat digunakan lagi{revokeTarget?.name ? <>, dan akun <b>{revokeTarget.name}</b> aktif kembali</> : null}.</p>}
        onClose={() => setRevokeTarget(null)}
        onConfirm={async () => {
          const { error: err } = await sendJson("/api/blacklist", "DELETE", { _id: revokeTarget!._id });
          if (err) return err;
          setNotice({ type: "ok", text: "Sanksi dicabut." });
          setRevokeTarget(null);
          reload();
        }}
      />
    </div>
  );
}

function AddManualModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", reason: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) { setF({ name: "", email: "", phone: "", reason: "" }); setError(""); setBusy(false); }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.email.trim() && !f.phone.trim()) return setError("Isi email atau nomor telepon.");
    if (f.reason.trim().length < 3) return setError("Alasan wajib diisi.");
    setBusy(true);
    const { error: err } = await sendJson("/api/blacklist", "POST", f);
    setBusy(false);
    if (err) return setError(err);
    onSaved();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah ke Blacklist"
      description="Untuk identitas yang belum/tidak memiliki akun."
      footer={<><Button variant="outline" onClick={onClose} disabled={busy}>Batal</Button><Button type="submit" form="blacklist-form" disabled={busy}>{busy ? "Menyimpan..." : "Simpan"}</Button></>}
    >
      <form id="blacklist-form" onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Nama (opsional)" htmlFor="bl-name"><Input id="bl-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></FormField>
        <FormField label="Email" htmlFor="bl-email"><Input id="bl-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></FormField>
        <FormField label="Nomor telepon" htmlFor="bl-phone"><Input id="bl-phone" type="tel" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></FormField>
        <FormField label="Alasan sanksi" htmlFor="bl-reason"><Textarea id="bl-reason" maxLength={500} value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></FormField>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      </form>
    </Modal>
  );
}
