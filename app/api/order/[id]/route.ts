import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import { NextRequest } from "next/server";
import { canViewOrder, forbidden, getActor, unauthorized } from "@/lib/access";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid order ID" }, { status: 400 });
    }

    await connectMongoDB();
    const result = await Order.findById(id).lean();
    if (!result) {
      return Response.json({ message: "Order not found" }, { status: 404 });
    }

    // Hanya pihak terkait (klien pemesan, organizer pemilik, atau admin) yang boleh melihat
    if (!canViewOrder(actor, result)) return forbidden();

    return Response.json({ orderDatas: result }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
