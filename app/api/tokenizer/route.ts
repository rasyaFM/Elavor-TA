// @ts-expect-error midtrans-client does not ship with TypeScript type declarations
import MidTrans from "midtrans-client";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "auth";
import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";

const snap = new MidTrans.Snap({
  isProduction: false,
  serverKey: process.env.SERVER_MIDTRANS || "",
  clientKey: process.env.CLIENT_MIDTRANS || "",
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { orderId, transactionId } = await req.json();
    if (!orderId || !transactionId) {
      return NextResponse.json(
        { message: "orderId and transactionId are required" },
        { status: 400 }
      );
    }

    await connectMongoDB();
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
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
