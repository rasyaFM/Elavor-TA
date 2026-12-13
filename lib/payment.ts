import connectMongoDB from "@/lib/mongodb";
import { snap } from "@/lib/midtrans";
import Order from "@/models/order";
import mongoose from "mongoose";
import crypto from "crypto";

type TMidtransStatus = {
  order_id?: string;
  transaction_status?: string;
  fraud_status?: string;
  gross_amount?: string | number;
};

/**
 * Menentukan apakah respons status dari Midtrans benar-benar berarti "lunas" untuk termin ini.
 * Fungsi murni → mudah diuji. TIDAK PERNAH memakai query string dari browser.
 */
export function evaluateMidtransStatus(
  status: TMidtransStatus,
  idCombination: string,
  expectedAmount: number
): { paid: boolean; reason?: string } {
  if (status?.order_id !== idCombination) return { paid: false, reason: "order_id tidak cocok" };

  const settled =
    status.transaction_status === "settlement" ||
    (status.transaction_status === "capture" &&
      (status.fraud_status === undefined || status.fraud_status === "accept"));
  if (!settled) return { paid: false, reason: `status belum lunas: ${status.transaction_status}` };

  if (Math.trunc(Number(status.gross_amount)) !== Math.trunc(expectedAmount)) {
    return { paid: false, reason: "nominal tidak cocok" };
  }
  return { paid: true };
}

/** Verifikasi tanda tangan notifikasi Midtrans: sha512(order_id + status_code + gross_amount + serverKey) */
export function isValidNotificationSignature(
  body: { order_id?: string; status_code?: string; gross_amount?: string; signature_key?: string },
  serverKey: string
): boolean {
  if (!body?.order_id || !body.status_code || !body.gross_amount || !body.signature_key || !serverKey) {
    return false;
  }
  const expected = crypto
    .createHash("sha512")
    .update(body.order_id + body.status_code + body.gross_amount + serverKey)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(body.signature_key));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

type TFetchStatus = (idCombination: string) => Promise<TMidtransStatus>;
const defaultFetchStatus: TFetchStatus = (id) => snap.transaction.status(id);

/**
 * Menandai termin sebagai "Paid" HANYA jika Midtrans (server-to-server) mengonfirmasi lunas.
 * Dipakai oleh redirect selesai-bayar (GET /api/order/transaction) dan webhook notifikasi.
 */
export async function settlePayment(
  idCombination: string,
  fetchStatus: TFetchStatus = defaultFetchStatus
): Promise<{ ok: boolean; orderId?: string; reason?: string }> {
  const [orderId, txNumber] = String(idCombination).split("_");
  const transactionId = parseInt(txNumber, 10);
  if (!mongoose.Types.ObjectId.isValid(orderId) || Number.isNaN(transactionId)) {
    return { ok: false, reason: "order_id tidak valid" };
  }

  await connectMongoDB();
  const order = await Order.findById(orderId);
  if (!order) return { ok: false, orderId, reason: "order tidak ditemukan" };

  const transactions: any[] = [...(order.transaction as any[])];
  const index = transactions.findIndex((tx) => Number(tx.id) === transactionId);
  if (index === -1) return { ok: false, orderId, reason: "termin tidak ditemukan" };
  if (transactions[index].status === "Paid") return { ok: true, orderId }; // idempotent

  let midtransStatus: TMidtransStatus;
  try {
    midtransStatus = await fetchStatus(idCombination);
  } catch (error) {
    return { ok: false, orderId, reason: "gagal memeriksa status ke Midtrans" };
  }

  const verdict = evaluateMidtransStatus(midtransStatus, idCombination, Number(transactions[index].price));
  if (!verdict.paid) return { ok: false, orderId, reason: verdict.reason };

  transactions[index] = { ...transactions[index], status: "Paid", paymentTime: new Date() };
  const allPaid = transactions.every((tx) => tx.status === "Paid");

  await Order.findByIdAndUpdate(orderId, {
    $set: {
      transaction: transactions,
      // Status order naik ke "Paid" hanya jika organizer sudah menerima pesanan
      ...(allPaid && order.status === "Accepted" ? { status: "Paid" } : {}),
    },
  });
  return { ok: true, orderId };
}
