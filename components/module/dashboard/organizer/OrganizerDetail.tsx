"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import PageHeader from "@/components/ui/page-header";
import Tabs from "@/components/ui/tabs";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useState } from "react";
import OrderManager from "../order/OrderManager";
import PackageManager from "../package/PackageManager";
import Notice, { type TNotice } from "../shared/Notice";
import { sendJson, useApi } from "../shared/useApi";

type TDetail = {
  organizer: { _id: string; name: string; email: string; phone: string; address: string; status: "active" | "blocked" };
  stats: { packages: number; orders: Record<string, number> };
};

// Admin: periksa organizer tertentu — profil, produk, dan order — lalu blokir/hapus bila perlu.
export default function OrganizerDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, error, reload } = useApi<TDetail>(`/api/admin/organizer/${id}`);
  const [tab, setTab] = useState<"package" | "order">("package");
  const [notice, setNotice] = useState<TNotice>(null);
  const [blockOpen, setBlockOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (isLoading) return <div className="h-40 animate-pulse rounded-3xl bg-mist" aria-busy="true" />;
  if (error || !data) {
    return (
      <div role="alert" className="rounded-3xl bg-white p-8 text-center shadow-soft">
        <p className="font-medium">{error || "Organizer tidak ditemukan."}</p>
        <Button asChild className="mt-4"><Link href="/dashboard/organizer">Kembali</Link></Button>
      </div>
    );
  }

  const { organizer: o, stats } = data;
  const totalOrders = Object.values(stats.orders).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-5">
      <Link href="/dashboard/organizer" className="inline-flex items-center gap-2 text-sm font-medium text-ink/70 hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke daftar organizer
      </Link>

      <PageHeader
        title={o.name}
        description="Detail organizer"
        actions={
          <>
            {o.status === "active" && <Button variant="outline" onClick={() => setBlockOpen(true)}>Blokir</Button>}
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>Hapus Organizer</Button>
          </>
        }
      />
      <Notice notice={notice} />

      <section className="grid gap-4 rounded-3xl bg-white p-5 shadow-soft sm:grid-cols-2 sm:p-6">
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-steel-deep" aria-hidden />{o.email}</li>
          <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-steel-deep" aria-hidden />{o.phone || "Belum diisi"}</li>
          <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />{o.address || "Belum diisi"}</li>
        </ul>
        <div className="flex flex-wrap items-start gap-2 sm:justify-end">
          {o.status === "blocked" ? <Badge tone="danger">Diblokir</Badge> : <Badge tone="success">Aktif</Badge>}
          <Badge tone="steel">{stats.packages} produk</Badge>
          <Badge tone="steel">{totalOrders} order</Badge>
          {(stats.orders.Requested ?? 0) > 0 && <Badge tone="gold">{stats.orders.Requested} menunggu konfirmasi</Badge>}
        </div>
      </section>

      <Tabs
        label="Data organizer"
        value={tab}
        onChange={(v) => setTab(v as "package" | "order")}
        tabs={[
          { value: "package", label: "Produk", count: stats.packages },
          { value: "order", label: "Order", count: totalOrders },
        ]}
      />
      {tab === "package" ? <PackageManager ownerId={o._id} embedded /> : <OrderManager organizerId={o._id} embedded />}

      <ConfirmDialog
        open={blockOpen}
        title="Blokir organizer"
        destructive
        confirmLabel="Blokir & masukkan blacklist"
        reasonLabel="Alasan sanksi"
        description={<p><b>{o.name}</b> tidak akan bisa login atau menerima pesanan, dan produknya disembunyikan dari katalog.</p>}
        onClose={() => setBlockOpen(false)}
        onConfirm={async ({ reason }) => {
          const { error: err } = await sendJson("/api/blacklist", "POST", { userId: o._id, reason });
          if (err) return err;
          setBlockOpen(false);
          setNotice({ type: "ok", text: "Organizer diblokir." });
          reload();
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        title="Hapus organizer"
        destructive
        confirmLabel="Hapus organizer"
        reasonLabel="Alasan sanksi"
        checkboxLabel="Sekaligus masukkan email & telepon ke blacklist"
        description={<p>Akun dan seluruh produk <b>{o.name}</b> dihapus permanen. Ditolak bila masih ada pesanan aktif.</p>}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async ({ reason, checked }) => {
          const { error: err } = await sendJson(`/api/admin/organizer/${o._id}`, "DELETE", { blacklist: checked, reason });
          if (err) return err;
          router.push("/dashboard/organizer");
        }}
      />
    </div>
  );
}
