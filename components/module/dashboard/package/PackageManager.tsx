"use client";

import AssetImage from "@/components/ui/asset-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import DataTable, { type TDataColumn } from "@/components/ui/data-table";
import PageHeader from "@/components/ui/page-header";
import { rupiah } from "@/lib/utils";
import { Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useState } from "react";
import { useOrganizerNames } from "../shared/hooks";
import Notice, { type TNotice } from "../shared/Notice";
import { sendJson, useApi } from "../shared/useApi";
import PackageFormModal from "./PackageFormModal";

type TProps = {
  /** admin: tampilkan produk satu organizer saja */
  ownerId?: string;
  /** dipakai di dalam halaman lain (tanpa judul halaman) */
  embedded?: boolean;
};

// Organizer: produk miliknya (CRUD). Admin: seluruh produk (moderasi: ubah/hapus), tanpa menambah.
export default function PackageManager({ ownerId, embedded }: Readonly<TProps>) {
  const { data: session, status } = useSession();
  const user: IUserSession = session?.user ?? {};
  const isAdmin = user.role === "admin";

  const url =
    status !== "authenticated"
      ? null
      : isAdmin
      ? ownerId
        ? `/api/package?id=${ownerId}`
        : "/api/package?all=1"
      : `/api/package?id=${user.id}`;

  const { data, isLoading, error, reload } = useApi<{ packageDatas: any[] }>(url);
  const names = useOrganizerNames(isAdmin && !ownerId);

  const [notice, setNotice] = useState<TNotice>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);

  const columns: TDataColumn<any>[] = [
    {
      key: "name",
      header: "Produk",
      primary: true,
      cell: (p) => (
        <div className="flex items-center gap-3">
          <AssetImage
            // ASSET: foto produk di tabel — otomatis dari data paket; fallback /no-image.png
            src={p.image ? `/uploads/${p.image}` : "/no-image.png"}
            alt=""
            label="Foto"
            sizes="48px"
            className="h-12 w-12 shrink-0 rounded-xl"
          />
          <Link href={`/package/${p._id}`} className="font-medium hover:underline">{p.name}</Link>
        </div>
      ),
    },
    { key: "category", header: "Kategori", cell: (p) => <Badge tone="gold" className="capitalize">{p.category?.name ?? "-"}</Badge> },
    { key: "price", header: "Harga", cell: (p) => rupiah(String(p.price)) },
    { key: "addons", header: "Add-ons", cell: (p) => (p.customItem ?? []).length },
    ...(isAdmin && !ownerId ? [{ key: "owner", header: "Organizer", cell: (p: any) => names[p.userId] ?? (Object.keys(names).length ? "Tidak diketahui" : "-") }] : []),
  ];

  const canAdd = !isAdmin; // hanya organizer yang menambah produk (admin hanya moderasi)

  return (
    <div className="space-y-5">
      {!embedded && (
        <PageHeader
          title={isAdmin ? "Semua Produk" : "Produk Saya"}
          description={isAdmin ? "Periksa dan moderasi produk seluruh organizer." : "Kelola paket layanan yang tampil di katalog."}
          actions={
            canAdd && (
              <Button variant="gold" onClick={() => { setEditing(undefined); setFormOpen(true); }}>
                <Plus className="h-4 w-4" aria-hidden /> Tambah Produk
              </Button>
            )
          }
        />
      )}
      <Notice notice={notice} />

      <DataTable
        columns={columns}
        rows={data?.packageDatas ?? []}
        rowKey={(p) => p._id}
        loading={isLoading || status === "loading"}
        error={error}
        emptyText={canAdd ? "Belum ada produk. Tambahkan produk pertama Anda." : "Belum ada produk."}
        actions={(p) => (
          <>
            <Button size="sm" variant="outline" onClick={() => { setEditing(p); setFormOpen(true); }}>Ubah</Button>
            <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(p)}>Hapus</Button>
          </>
        )}
      />

      <PackageFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        ownerId={user.id ?? ""}
        pkg={editing}
        onSaved={(message) => { setNotice({ type: "ok", text: message }); reload(); }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Hapus produk"
        destructive
        confirmLabel="Hapus"
        description={<p>Produk <b>{deleteTarget?.name}</b> akan dihapus dari katalog. Pesanan yang sudah ada tidak terpengaruh.</p>}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const { error: err } = await sendJson("/api/package", "DELETE", { _id: deleteTarget._id });
          if (err) return err;
          setNotice({ type: "ok", text: "Produk dihapus." });
          setDeleteTarget(null);
          reload();
        }}
      />
    </div>
  );
}
