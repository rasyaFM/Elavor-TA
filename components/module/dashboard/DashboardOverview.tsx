"use client";

import { Badge, OrderStatusBadge } from "@/components/ui/badge";
import PageHeader from "@/components/ui/page-header";
import { rupiah } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useApi } from "./shared/useApi";

type TStats = {
  role: "admin" | "organizer";
  packages: number;
  orders: Record<string, number>;
  totalOrders: number;
  revenue: number;
  recentOrders: any[];
  clients?: number;
  organizers?: number;
  pendingRequests?: number;
  blocked?: number;
  pendingList?: { _id: string; name: string; email: string }[];
};

function Stat({ label, value, hint, href, highlight }: { label: string; value: React.ReactNode; hint?: string; href?: string; highlight?: boolean }) {
  const body = (
    <div className={`h-full rounded-3xl p-5 shadow-soft transition ${highlight ? "bg-gold text-ink" : "bg-white"} ${href ? "hover:-translate-y-0.5 hover:shadow-lift" : ""}`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${highlight ? "text-ink/70" : "text-steel-deep"}`}>{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
      {hint && <p className={`mt-1 text-xs ${highlight ? "text-ink/70" : "text-ink/60"}`}>{hint}</p>}
    </div>
  );
  return href ? <Link href={href} className="block">{body}</Link> : body;
}

export default function DashboardOverview() {
  const { data, isLoading, error } = useApi<TStats>("/api/dashboard/stats");

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-mist" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-3xl bg-mist" />)}
        </div>
      </div>
    );
  }
  if (error || !data) return <p role="alert" className="rounded-3xl bg-white p-8 text-center text-sm text-danger shadow-soft">{error || "Data tidak tersedia."}</p>;

  const isAdmin = data.role === "admin";
  const requested = data.orders.Requested ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isAdmin ? "Ringkasan Platform" : "Ringkasan Bisnis Anda"}
        description={isAdmin ? "Pantau akun, produk, dan transaksi seluruh organizer." : "Pantau produk dan pesanan yang masuk ke Anda."}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isAdmin ? (
          <>
            <Stat label="Permintaan Organizer" value={data.pendingRequests ?? 0} hint="Menunggu keputusan" href="/dashboard/organizer" highlight={(data.pendingRequests ?? 0) > 0} />
            <Stat label="Organizer" value={data.organizers ?? 0} href="/dashboard/organizer" />
            <Stat label="Klien" value={data.clients ?? 0} href="/dashboard/user" />
            <Stat label="Akun Diblokir" value={data.blocked ?? 0} href="/dashboard/blacklist" />
          </>
        ) : (
          <>
            <Stat label="Pesanan Baru" value={requested} hint="Menunggu konfirmasi Anda" href="/dashboard/order" highlight={requested > 0} />
            <Stat label="Menunggu Pembayaran" value={data.orders.Accepted ?? 0} hint="Sudah Anda terima" />
            <Stat label="Lunas / Selesai" value={(data.orders.Paid ?? 0) + (data.orders.Completed ?? 0)} />
            <Stat label="Produk Aktif" value={data.packages} href="/dashboard/package" />
          </>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Total Pesanan" value={data.totalOrders} href="/dashboard/order" />
        {isAdmin && <Stat label="Total Produk" value={data.packages} href="/dashboard/package" />}
        <Stat label="Pendapatan Masuk" value={rupiah(String(data.revenue))} hint="Dari termin yang sudah lunas" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-medium">Pesanan Terbaru</h2>
            <Link href="/dashboard/order" className="inline-flex items-center gap-1 text-sm font-medium text-steel-deep hover:underline">
              Semua <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-ink/60">Belum ada pesanan.</p>
          ) : (
            <ul className="mt-4 divide-y divide-mist">
              {data.recentOrders.map((o) => (
                <li key={o._id}>
                  <Link href={`/order/${o._id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{o.package?.name}</p>
                      <p className="truncate text-xs text-ink/60">{o.profile?.name} · {rupiah(String(o.totalPrice))}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {isAdmin ? (
          <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium">Perlu Keputusan</h2>
              <Link href="/dashboard/organizer" className="inline-flex items-center gap-1 text-sm font-medium text-steel-deep hover:underline">
                Kelola <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {(data.pendingList ?? []).length === 0 ? (
              <p className="mt-4 text-sm text-ink/60">Tidak ada permintaan menjadi organizer.</p>
            ) : (
              <ul className="mt-4 divide-y divide-mist">
                {data.pendingList!.map((u) => (
                  <li key={u._id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{u.name}</p>
                      <p className="truncate text-xs text-ink/60">{u.email}</p>
                    </div>
                    <Badge tone="gold">Menunggu</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <section className="rounded-3xl bg-ink p-6 text-canvas">
            <h2 className="font-display text-lg font-medium">Mulai dari sini</h2>
            <p className="mt-2 text-sm text-canvas/75">
              Tambahkan produk yang menarik, lalu tanggapi pesanan masuk dengan cepat agar klien dapat segera membayar.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <Link href="/dashboard/package" className="rounded-full bg-gold px-5 py-2.5 font-semibold text-ink hover:bg-gold-light">Kelola Produk</Link>
              <Link href="/dashboard/order" className="rounded-full border border-canvas/40 px-5 py-2.5 font-semibold hover:bg-canvas hover:text-ink">Lihat Pesanan</Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
