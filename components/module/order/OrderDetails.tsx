"use client";

import AssetImage from "@/components/ui/asset-image";
import { Badge, OrderStatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import {
  ACTION_LABEL,
  STATUS_LABEL,
  allowedNextStatuses,
  hasPaid,
  isPayable,
  type TActorRole,
  type TOrderStatus,
} from "@/lib/order-status";
import { rupiah } from "@/lib/utils";
import { ArrowLeft, CalendarDays, CreditCard, Mail, MapPin, Phone, User } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

type TProps = {
  data: any;
  userInfo: any;
};

const OrderDetails = ({ data, userInfo }: Readonly<TProps>) => {
  const [order, setOrder] = useState<any>(data);
  const [pending, setPending] = useState<TOrderStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const user = userInfo ?? {};

  // Peran yang berlaku untuk pesanan INI (sama persis dengan aturan di server)
  const actorRole: TActorRole | null =
    user.role === "admin"
      ? "admin"
      : user.role === "organizer" && String(order.organizerId) === String(user.id)
      ? "organizer"
      : String(order.profile?.id) === String(user.id)
      ? "klien"
      : null;

  const isClientOwner = actorRole === "klien";
  const nextStatuses = actorRole ? allowedNextStatuses(actorRole, order.status, hasPaid(order.transaction)) : [];
  const canPay = isClientOwner && isPayable(order.status);
  const destructive = (s: TOrderStatus) => s === "Rejected" || s === "Cancelled";
  const backHref = user.role === "admin" || user.role === "organizer" ? "/dashboard/order" : "/profile";

  // Snap Midtrans hanya dimuat untuk klien pemilik pesanan.
  // Variabel env untuk browser WAJIB berawalan NEXT_PUBLIC_.
  useEffect(() => {
    if (!isClientOwner) return;
    const script = document.createElement("script");
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", process.env.NEXT_PUBLIC_CLIENT_MIDTRANS ?? "");
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, [isClientOwner]);

  const changeStatus = async (next: TOrderStatus): Promise<string | void> => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/order/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order._id, status: next }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) return json?.message || "Gagal memperbarui status.";
      setOrder(json.data);
      setMessage({ type: "ok", text: `Status diperbarui: ${STATUS_LABEL[next]}.` });
    } catch {
      return "Koneksi bermasalah. Coba lagi.";
    } finally {
      setBusy(false);
    }
  };

  const onAction = async (next: TOrderStatus) => {
    if (destructive(next)) return setPending(next);
    const err = await changeStatus(next);
    if (err) setMessage({ type: "error", text: err });
  };

  const checkout = async (tx: { id: number }) => {
    setMessage(null);
    try {
      const res = await fetch("/api/tokenizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order._id, transactionId: tx.id }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.result?.token) throw new Error(json?.message || "Gagal memulai pembayaran.");
      // Setelah bayar, server memverifikasi ke Midtrans sebelum mencatat "Paid".
      const goBack = (result: any) => {
        window.location.href = `/api/order/transaction?order_id=${encodeURIComponent(result?.order_id ?? `${order._id}_${tx.id}`)}`;
      };
      (window as any).snap.pay(json.result.token, {
        onSuccess: goBack,
        onPending: goBack,
        onError: () => setMessage({ type: "error", text: "Pembayaran gagal. Silakan coba lagi." }),
      });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Terjadi kesalahan." });
    }
  };

  const items: any[] = order.customItem ?? [];
  const transactions: any[] = order.transaction ?? [];
  const shortId = String(order._id).slice(-6).toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-ink/70 hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-light sm:text-4xl">Pesanan #{shortId}</h1>
          <OrderStatusBadge status={order.status} />
        </div>
        {order.createdAt && (
          <p className="mt-1 text-sm text-ink/60">Dibuat {new Date(order.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ===== Kolom utama ===== */}
        <div className="space-y-5">
          <section className="flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-soft sm:flex-row sm:p-5">
            <AssetImage
              // ASSET: foto paket di detail pesanan — otomatis dari data paket; fallback /no-image.png
              src={order.package?.image ? `/uploads/${order.package.image}` : "/no-image.png"}
              alt={`Foto paket ${order.package?.name ?? ""}`}
              label="Foto paket"
              sizes="(min-width:640px) 200px, 100vw"
              className="aspect-[4/3] w-full shrink-0 rounded-2xl sm:aspect-square sm:w-44"
            />
            <div className="min-w-0">
              {order.package?.category && <Badge tone="gold" className="capitalize">{order.package.category}</Badge>}
              <h2 className="mt-2 font-display text-2xl font-medium">{order.package?.name}</h2>
              <p className="mt-1 text-sm text-ink/60">Harga paket</p>
              <p className="font-display text-xl font-semibold">{rupiah(String(order.package?.price))}</p>
              {user.role !== "klien" && (
                <Link href={`/package/${order.package?.id}`} className="mt-3 inline-block text-sm font-medium text-steel-deep hover:underline">Lihat halaman paket</Link>
              )}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-lg font-medium">Rincian Biaya</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ink/70">Paket {order.package?.name}</dt><dd className="font-medium">{rupiah(String(order.package?.price))}</dd></div>
              {items.map((item, i) => (
                <div key={`${item.name}-${i}`} className="flex justify-between gap-4">
                  <dt className="flex min-w-0 items-center gap-2 text-ink/70">
                    <span className="truncate">{item.name}</span>
                    {item.request && <Badge tone="steel">Permintaan</Badge>}
                  </dt>
                  <dd className="shrink-0 font-medium">{rupiah(String(item.price))}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex items-end justify-between border-t border-mist pt-4">
              <span className="text-sm text-ink/70">Total</span>
              <span className="font-display text-2xl font-semibold">{rupiah(String(order.totalPrice))}</span>
            </div>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-medium"><CreditCard className="h-5 w-5 text-steel-deep" aria-hidden /> Jadwal Pembayaran</h2>
            <ul className="mt-4 space-y-3">
              {transactions.map((tx) => {
                const paid = tx.status === "Paid";
                return (
                  <li key={tx.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mist p-4">
                    <div>
                      <p className="text-sm font-medium">Pembayaran {tx.id} dari {transactions.length}</p>
                      <p className="font-display text-lg font-semibold">{rupiah(String(tx.price))}</p>
                      {paid && tx.paymentTime && <p className="text-xs text-ink/60">Dibayar {new Date(tx.paymentTime).toLocaleDateString("id-ID")}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={paid ? "success" : "neutral"}>{paid ? "Lunas" : "Belum dibayar"}</Badge>
                      {!paid && canPay && <Button size="sm" variant="gold" onClick={() => checkout(tx)}>Bayar</Button>}
                    </div>
                  </li>
                );
              })}
            </ul>
            {isClientOwner && order.status === "Requested" && <p className="mt-4 text-sm text-ink/70">Pembayaran dibuka setelah organizer menerima pesanan Anda.</p>}
            {isClientOwner && ["Rejected", "Decline", "Cancelled"].includes(order.status) && <p className="mt-4 text-sm text-ink/70">Pesanan ini tidak dapat dibayar.</p>}
          </section>
        </div>

        {/* ===== Kolom samping ===== */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <section className="rounded-3xl bg-ink p-5 text-canvas shadow-lift sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Status Pesanan</p>
            <p className="mt-2 font-display text-xl font-medium">{STATUS_LABEL[order.status as TOrderStatus] ?? order.status}</p>
            {transactions.length > 0 && (
              <p className="mt-1 text-sm text-canvas/70">
                Pembayaran: {transactions.filter((t) => t.status === "Paid").length} dari {transactions.length} termin lunas
              </p>
            )}
            {nextStatuses.length > 0 && (
              <div className="mt-5 flex flex-col gap-2">
                {nextStatuses.map((next) => (
                  <Button
                    key={next}
                    variant={destructive(next) ? "outline-light" : "gold"}
                    disabled={busy}
                    onClick={() => onAction(next)}
                  >
                    {ACTION_LABEL[next] ?? next}
                  </Button>
                ))}
              </div>
            )}
            {message && (
              <p role={message.type === "error" ? "alert" : "status"} className={`mt-4 rounded-2xl px-4 py-3 text-sm ${message.type === "error" ? "bg-danger/25" : "bg-success/25"}`}>
                {message.text}
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-lg font-medium">Acara</h2>
            <p className="mt-3 flex items-start gap-2 text-sm">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />
              {order.time ? new Date(order.time).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "-"}
            </p>
          </section>

          <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
            <h2 className="font-display text-lg font-medium">Pemesan</h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-start gap-2"><User className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />{order.profile?.name}</li>
              <li className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden /><span className="break-all">{order.profile?.email}</span></li>
              <li className="flex items-start gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />{order.profile?.phone || "-"}</li>
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-steel-deep" aria-hidden />
                {[order.profile?.address, order.profile?.city, order.profile?.postalCode, order.profile?.country].filter(Boolean).join(", ") || "-"}
              </li>
            </ul>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={!!pending}
        title={pending === "Rejected" ? "Tolak pesanan" : "Batalkan pesanan"}
        destructive
        confirmLabel={pending === "Rejected" ? "Ya, tolak" : "Ya, batalkan"}
        description={<p>{pending === "Rejected" ? "Pesanan akan ditolak dan klien diberi tahu lewat status." : "Pesanan dibatalkan dan tidak dapat diaktifkan kembali."} Tindakan ini tidak dapat diurungkan.</p>}
        onClose={() => setPending(null)}
        onConfirm={async () => {
          const err = await changeStatus(pending!);
          if (err) return err;
          setPending(null);
        }}
      />
    </div>
  );
};

export default OrderDetails;
