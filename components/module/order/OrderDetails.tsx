"use client";

import ImagePreview from "@/components/common/ImagePreview";
import { rupiah } from "@/lib/utils";
import {
  ACTION_LABEL,
  STATUS_LABEL,
  allowedNextStatuses,
  hasPaid,
  isPayable,
  type TActorRole,
  type TOrderStatus,
} from "@/lib/order-status";
import React, { useEffect, useState } from "react";
import { CircleDollarSign } from "lucide-react";

type TProps = {
  data: any;
  userInfo: any;
};

const OrderDetails = (props: TProps) => {
  const [order, setOrder] = useState<any>(props.data);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState<TOrderStatus | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const user = props.userInfo ?? {};

  // Peran yang berlaku untuk pesanan INI (sama dengan aturan di server)
  const actorRole: TActorRole | null =
    user.role === "admin"
      ? "admin"
      : user.role === "organizer" && String(order.organizerId) === String(user.id)
      ? "organizer"
      : String(order.profile?.id) === String(user.id)
      ? "klien"
      : null;

  const isClientOwner = actorRole === "klien";
  const nextStatuses = actorRole
    ? allowedNextStatuses(actorRole, order.status, hasPaid(order.transaction))
    : [];
  const canPay = isClientOwner && isPayable(order.status);

  // Muat script Snap Midtrans hanya untuk klien pemilik pesanan.
  // Catatan: variabel env untuk browser WAJIB berawalan NEXT_PUBLIC_.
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

  const changeStatus = async (next: TOrderStatus) => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/order/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order._id, status: next }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) throw new Error(json?.message || "Gagal memperbarui status.");
      setOrder(json.data);
      setMessage({ type: "ok", text: `Status diperbarui: ${STATUS_LABEL[next]}.` });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Terjadi kesalahan." });
    } finally {
      setBusy(false);
      setConfirming(null);
    }
  };

  const checkout = async (tx: { price: number; id: number }) => {
    setMessage(null);
    try {
      const res = await fetch("/api/tokenizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order._id, transactionId: tx.id }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.result?.token) {
        throw new Error(json?.message || "Gagal memulai pembayaran.");
      }
      // Setelah bayar, server memverifikasi ke Midtrans sebelum mencatat "Paid".
      const goBack = (result: any) => {
        window.location.href = `/api/order/transaction?order_id=${encodeURIComponent(
          result?.order_id ?? `${order._id}_${tx.id}`
        )}`;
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

  const statusBadgeClass =
    order.status === "Rejected" || order.status === "Decline" || order.status === "Cancelled"
      ? "badge badge-error text-white text-md font-semibold my-auto"
      : order.status === "Requested"
      ? "badge badge-warning text-white text-md font-semibold my-auto"
      : "badge badge-success text-white text-md font-semibold my-auto";

  const statusDom = () => (
    <div className="flex flex-col gap-2">
      <h3 className={statusBadgeClass + " h-auto py-2"}>
        {STATUS_LABEL[order.status as TOrderStatus] ?? order.status}
      </h3>
      {nextStatuses.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {nextStatuses.map((next) => {
            const destructive = next === "Rejected" || next === "Cancelled";
            const isConfirming = confirming === next;
            return (
              <button
                key={next}
                type="button"
                disabled={busy}
                onClick={() =>
                  destructive && !isConfirming ? setConfirming(next) : changeStatus(next)
                }
                className={
                  destructive
                    ? "btn btn-outline btn-error btn-sm"
                    : "btn btn-primary btn-sm"
                }
              >
                {isConfirming ? "Yakin? Klik lagi" : ACTION_LABEL[next] ?? next}
              </button>
            );
          })}
        </div>
      )}
      {message && (
        <p
          role="status"
          className={message.type === "error" ? "text-sm text-error" : "text-sm text-success"}
        >
          {message.text}
        </p>
      )}
    </div>
  );

  return (
    <div className="overflow-x-hidden">
      <h3 className="text-center font-bold text-2xl mb-5">ORDER DETAIL</h3>
      <div className="flex justify-between">
        <div className="flex flex-col gap-2 w-[50%]">
          <div className="flex gap-3">
            <ImagePreview
              source={order.package.image}
              common
              style={{
                width: "80px",
                height: "80px",
                objectFit: "cover",
                objectPosition: "50% 100%",
                borderRadius: "16px",
              }}
            />
            <div className="w-fit flex flex-col justify-center">
              <h3 className="text-lg font-bold ">{order.package.name}</h3>
              <h3 className="text-md font-semibold">
                Base Price: {rupiah(order.package.price)}
              </h3>
            </div>
          </div>
          <div className="flex gap-3">
            <h3 className="text-md font-semibold">Booking for date :</h3>
            <h3 className="text-md font-semibold">
              {new Date(order.time).toLocaleDateString()}
            </h3>
          </div>
          <div className="w-full">
            <h3 className="text-md font-semibold">Total Price :</h3>
            <div className="flex flex-col mx-5 mr-14">
              <div className="flex w-full justify-between">
                <h3 className="text-md">Base Price:</h3>
                <h3 className="text-md font-semibold">
                  {rupiah(order.package.price)}
                </h3>
              </div>
              {(order.customItem ?? []).length > 0 && (
                <div className="flex w-full justify-between">
                  <h3 className="text-md">Additional :</h3>
                </div>
              )}
              {(order.customItem ?? []).length > 0 &&
                (order.customItem ?? []).map((item: any) => (
                  <div key={item.id} className="flex w-full justify-between">
                    <h3 className="text-md ml-3">{item.name}:</h3>
                    <h3 className="text-md font-semibold">
                      {rupiah(item.price)}
                    </h3>
                  </div>
                ))}
              <div className="flex w-full justify-between border-t-2">
                <h3 className="text-md">Total Price:</h3>
                <h3 className="text-md font-semibold">
                  {rupiah(order.totalPrice)}
                </h3>
              </div>
            </div>
          </div>
          <div className="flex items-center w-full gap-2 mt-5">
            <h3>Number of Payments :</h3>
            <h3 className="text-md font-semibold">
              {order.transaction.length}
            </h3>
          </div>
          <div className="flex flex-col w-full gap-2">
            <h3>Transaction :</h3>
            <table className="table table-sm border border-1">
              <thead>
                <tr>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Date</th>
                  {isClientOwner && (
                    <th>
                      <h3 className="text-center">Payment</h3>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {order.transaction.map((data: any) => (
                  <tr key={data.id}>
                    <td>{rupiah(data.price)}</td>
                    <td>
                      <div
                        className={
                          data.status == "Paid"
                            ? "badge badge-success text-white font-semibold my-auto"
                            : "badge badge-warning text-white font-semibold my-auto"
                        }
                      >
                        {data.status}
                      </div>
                    </td>
                    <td>
                      {data.paymentTime
                        ? new Date(data.paymentTime).toLocaleString()
                        : "-"}
                    </td>
                    {isClientOwner && (
                      <td>
                        {data.status === "Paid" ? (
                          "-"
                        ) : canPay ? (
                          <button
                            type="button"
                            aria-label="Bayar termin ini"
                            onClick={() => checkout({ price: data.price, id: data.id })}
                          >
                            <CircleDollarSign color="green" className="hover:cursor-pointer mx-auto" />
                          </button>
                        ) : (
                          <span className="text-xs text-gray-500">
                            {order.status === "Requested" ? "Menunggu organizer" : "-"}
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex flex-col w-[50%]">
          <div className="flex flex-col w-full gap-2">
            <div className="flex justify-between gap-5">
              <div className="flex flex-col w-full">
                <label htmlFor="postalCode">Order Id</label>
                <h3 className="text-md font-semibold">{order._id}</h3>
              </div>
              <div className="flex flex-col w-full">
                <label htmlFor="city">Status</label>
                {statusDom()}
              </div>
            </div>
            <div className="flex justify-between gap-5">
              <div className="flex flex-col w-full">
                <label htmlFor="postalCode">Name</label>
                <h3 className="text-md font-semibold">
                  {order.profile.name}
                </h3>
              </div>
              <div className="flex flex-col w-full">
                <label htmlFor="city">Email</label>
                <h3 className="text-md font-semibold">
                  {order.profile.email}
                </h3>
              </div>
            </div>
            <div className="flex flex-col w-full">
              <label htmlFor="address">Address</label>
              <h3 className="text-md font-semibold">
                {order.profile.address}
              </h3>
            </div>
            <div className="flex flex-col w-full">
              <label htmlFor="phone">Phone</label>
              <h3 className="text-md font-semibold">
                {order.profile.phone}
              </h3>
            </div>
            <div className="flex justify-between gap-5">
              <div className="flex flex-col w-full">
                <label htmlFor="postalCode">Postal Code</label>
                <h3 className="text-md font-semibold">
                  {order.profile.postalCode}
                </h3>
              </div>
              <div className="flex flex-col w-full">
                <label htmlFor="city">City</label>
                <h3 className="text-md font-semibold">
                  {order.profile.city}
                </h3>
              </div>
            </div>
            <div className="flex flex-col w-full">
              <label htmlFor="country">Country</label>
              <h3 className="text-md font-semibold">
                {order.profile.country}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
