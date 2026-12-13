import { NextRequest, NextResponse } from "next/server";
import connectMongoDB from "@/lib/mongodb";
import { snap } from "@/lib/midtrans";
import { getActor, isOrderOwner } from "@/lib/access";
import { isPayable } from "@/lib/order-status";
import mongoose from "mongoose";
import Order from "@/models/order";

export async function POST(req: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { orderId, transactionId } = await req.json();
    if (!orderId || !transactionId) {
      return NextResponse.json(
        { message: "orderId and transactionId are required" },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return NextResponse.json({ message: "Invalid order ID" }, { status: 400 });
    }

    await connectMongoDB();
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    // Hanya klien pemilik pesanan yang boleh membayar pesanannya
    if (!isOrderOwner(actor, order)) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
    // Pembayaran dibuka setelah organizer menerima pesanan
    if (!isPayable(order.status)) {
      return NextResponse.json(
        { message: "Pesanan belum dapat dibayar. Tunggu organizer menerima pesanan terlebih dahulu." },
        { status: 409 }
      );
    }

    // Ambil nominal asli termin dari database agar tidak bisa dimanipulasi dari frontend
    const targetTx = order.transaction.find(
      (tx) => Number(tx.id) === Number(transactionId)
    );
    if (!targetTx) {
      return NextResponse.json(
        { message: "Transaction installment not found" },
        { status: 404 }
      );
    }

    if (targetTx.status === "Paid") {
      return NextResponse.json({ message: "Termin ini sudah dibayar." }, { status: 409 });
    }

    const grossAmount = Math.trunc(Number(targetTx.price));
    const packageName = String(order.package?.name || "Event Package").slice(
      0,
      50
    );
    const profile = order.profile as {
      name?: string;
      email?: string;
      phone?: string;
    };

    const parameter = {
      item_details: [
        {
          id: `${orderId}_${transactionId}`,
          name: packageName,
          price: grossAmount,
          quantity: 1,
        },
      ],
      transaction_details: {
        order_id: `${orderId}_${transactionId}`,
        gross_amount: grossAmount,
      },
      customer_details: {
        first_name: profile?.name || "Customer",
        email: profile?.email || "",
        phone: profile?.phone || "",
      },
    };

    const result = await snap.createTransaction(parameter);
    return NextResponse.json({ result });
  } catch (error) {
    console.error("Midtrans tokenizer error:", error);
    const message = error instanceof Error ? error.message : "Payment error";
    return NextResponse.json({ message }, { status: 500 });
  }
}
