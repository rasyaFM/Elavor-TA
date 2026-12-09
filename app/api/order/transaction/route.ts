import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const searchParams = request.nextUrl.searchParams;
  const idCombination = searchParams.get("order_id");
  const status = searchParams.get("transaction_status");

  if (!idCombination || !idCombination.includes("_")) {
    return NextResponse.redirect(new URL("/profile", origin));
  }

  const [orderId, txNumberStr] = idCombination.split("_");
  const transactionId = parseInt(txNumberStr, 10);

  if (!mongoose.Types.ObjectId.isValid(orderId) || isNaN(transactionId)) {
    return NextResponse.redirect(new URL("/profile", origin));
  }

  try {
    const isSuccessPayment = status === "settlement" || status === "capture";

    if (isSuccessPayment) {
      await connectMongoDB();

      const orderDetail = await Order.findById(orderId);
      if (!orderDetail) {
        return NextResponse.redirect(new URL("/profile", origin));
      }

      const updatedTransactions = [...orderDetail.transaction];
      const txIndex = updatedTransactions.findIndex(
        (tx) => Number(tx.id) === transactionId
      );

      if (txIndex !== -1) {
        updatedTransactions[txIndex] = {
          ...updatedTransactions[txIndex],
          status: "Paid",
          paymentTime: new Date(),
        };
      }

      // Cek apakah semua termin pembayaran sudah lunas
      const isAllPaid =
        updatedTransactions.length > 0 &&
        updatedTransactions.every((tx) => tx.status === "Paid");

      await Order.findByIdAndUpdate(orderId, {
        $set: {
          transaction: updatedTransactions,
          ...(isAllPaid ? { status: "Paid" } : {}),
        },
      });
    }

    return NextResponse.redirect(new URL(`/order/${orderId}`, origin));
  } catch (error) {
    console.error("Transaction callback error:", error);
    return NextResponse.redirect(new URL(`/order/${orderId}`, origin));
  }
}
