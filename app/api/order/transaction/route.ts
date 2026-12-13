import { settlePayment } from "@/lib/payment";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

// Tujuan redirect Midtrans setelah pembayaran. Status di query string TIDAK dipercaya:
// pembayaran hanya dicatat jika Midtrans mengonfirmasi lunas lewat panggilan server-ke-server.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const idCombination = request.nextUrl.searchParams.get("order_id");

  if (!idCombination || !idCombination.includes("_")) {
    return NextResponse.redirect(new URL("/profile", origin));
  }
  const orderId = idCombination.split("_")[0];
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return NextResponse.redirect(new URL("/profile", origin));
  }

  try {
    const result = await settlePayment(idCombination);
    if (!result.ok) console.warn("Payment not settled:", idCombination, result.reason);
  } catch (error) {
    console.error("Transaction callback error:", error);
  }
  return NextResponse.redirect(new URL(`/order/${orderId}`, origin));
}
