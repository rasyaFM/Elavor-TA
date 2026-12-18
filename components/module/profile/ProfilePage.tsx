"use client";

import EditProfileModal from "@/components/module/profile/EditProfileModal";
import { Badge, OrderStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { rupiah } from "@/lib/utils";
import { Mail, MapPin, Phone } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

const roleLabel: Record<string, string> = { klien: "Klien", organizer: "Organizer", admin: "Admin" };

// Profil akun + riwayat pesanan (klien). page.tsx hanya memanggil komponen ini.
export default function ProfilePage() {
  const { data: session, status } = useSession();
  const userId = (session?.user as IUserSession | undefined)?.id;

  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const [userRes, orderRes] = await Promise.all([fetch(`/api/user/${id}`), fetch(`/api/order/user/${id}`)]);
      if (userRes.ok) setProfile((await userRes.json())?.user ?? null);
      if (orderRes.ok) {
        const json = await orderRes.json();
        setOrders(Array.isArray(json?.orderDatas) ? json.orderDatas : json?.orderDatas ? [json.orderDatas] : []);
      }
    } catch (error) {
      console.error("Failed to fetch profile data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && userId) load(userId);
    else if (status === "unauthenticated") setIsLoading(false);
  }, [status, userId, load]);

  const requestOrganizer = async () => {
    if (!userId) return;
    setRequesting(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/user/request/${userId}`, { method: "PUT" });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || "Gagal mengajukan permintaan.");
      setProfile((p: any) => ({ ...p, request: true }));
      setMessage({ type: "ok", text: "Permintaan terkirim. Admin akan meninjau pengajuan Anda." });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Terjadi kesalahan." });
    } finally {
      setRequesting(false);
    }
  };

  if (isLoading || status === "loading") {
    return (
      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]" aria-busy="true">
        <div className="h-96 animate-pulse rounded-4xl bg-mist" />
        <div className="h-96 animate-pulse rounded-4xl bg-mist" />
      </div>
    );
  }

  const role = profile?.role ?? "klien";
  const initials = (profile?.name ?? "?").split(/\s+/).slice(0, 2).map((p: string) => p[0]?.toUpperCase()).join("");

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
      <section className="rounded-4xl bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-4">
          <span
            // ASSET: foto profil — belum ada fitur unggah foto profil; sementara memakai inisial nama
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gold font-display text-xl font-semibold text-ink"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-medium">{profile?.name || "-"}</h1>
            <Badge tone="steel">{roleLabel[role] ?? role}</Badge>
          </div>
        </div>

        <ul className="mt-6 space-y-3 text-sm">
          <li className="flex items-start gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden /><span className="break-all">{profile?.email || "-"}</span></li>
          <li className="flex items-start gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />{profile?.phone || "Belum diisi"}</li>
          <li className="flex items-start gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />{profile?.address || "Belum diisi"}</li>
        </ul>

        <div className="mt-7 flex flex-col gap-2">
          <Button variant="default" onClick={() => setEditOpen(true)}>Ubah Profil</Button>
          {(role === "admin" || role === "organizer") && (
            <Button asChild variant="gold"><Link href="/dashboard">Buka Dashboard</Link></Button>
          )}
          {role === "klien" && (
            profile?.request ? (
              <p className="rounded-2xl bg-gold/20 px-4 py-3 text-center text-sm font-medium text-gold-deep">Permintaan menjadi organizer sedang ditinjau admin</p>
            ) : (
              <Button variant="outline" onClick={requestOrganizer} disabled={requesting}>{requesting ? "Mengirim..." : "Ajukan Jadi Organizer"}</Button>
            )
          )}
        </div>
        {message && (
          <p role={message.type === "error" ? "alert" : "status"} className={`mt-4 rounded-2xl px-4 py-3 text-sm font-medium ${message.type === "error" ? "bg-danger/10 text-danger" : "bg-success/15 text-success"}`}>
            {message.text}
          </p>
        )}
      </section>

      {role === "klien" && (
        <section className="rounded-4xl bg-white p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-2xl font-light">Riwayat Pesanan</h2>
          {orders.length === 0 ? (
            <div className="mt-6 rounded-3xl bg-canvas p-8 text-center">
              <p className="text-sm text-ink/70">Anda belum memiliki pesanan.</p>
              <Button asChild variant="gold" className="mt-4"><Link href="/package">Jelajahi Paket</Link></Button>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {orders.map((o) => (
                <li key={o._id}>
                  <Link href={`/order/${o._id}`} className="flex flex-col gap-3 rounded-3xl border border-mist p-4 transition hover:border-ink/30 hover:shadow-soft sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg font-medium">{o.package?.name}</p>
                      <p className="text-sm text-ink/60">
                        {o.time ? new Date(o.time).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"}
                        {" · "}
                        {rupiah(String(o.totalPrice))}
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} data={profile} onSaved={() => { setMessage({ type: "ok", text: "Profil diperbarui." }); if (userId) load(userId); }} />
    </div>
  );
}
