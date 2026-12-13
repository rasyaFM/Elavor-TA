import { isValidNotificationSignature, settlePayment } from "@/lib/payment";
import { NextRequest } from "next/server";

// Webhook notifikasi pembayaran Midtrans (opsional tetapi disarankan: tetap mencatat pembayaran
// walau pengguna menutup browser sebelum kembali ke situs).
// Daftarkan URL  https://<domain-anda>/api/order/notification  di dashboard Midtrans
// (Settings → Configuration → Payment Notification URL).
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!isValidNotificationSignature(body, process.env.SERVER_MIDTRANS || "")) {
      return Response.json({ message: "Invalid signature" }, { status: 403 });
    }
    // Tanda tangan valid, tetapi status tetap diperiksa ulang langsung ke Midtrans.
    const result = await settlePayment(String(body.order_id));
    return Response.json({ ok: result.ok });
  } catch (error) {
    console.error("Midtrans notification error:", error);
    return Response.json({ message: "Error" }, { status: 500 });
  }
}
