import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import { NextRequest } from "next/server";
import { auth } from "auth";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await Promise.resolve(params);
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid order ID" }, { status: 400 });
    }

    await connectMongoDB();
    const result = await Order.findById(id).lean();

    if (!result) {
      return Response.json({ message: "Order not found" }, { status: 404 });
    }

    return Response.json({ orderDatas: result }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
