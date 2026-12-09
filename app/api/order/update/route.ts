import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import { NextRequest } from "next/server";
import { auth } from "auth";

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const {
      orderId,
      profile,
      packages,
      time,
      totalPrice,
      organizerId,
      customItem,
      status,
      transaction,
    } = await request.json();

    if (!orderId) {
      return Response.json(
        { message: "orderId is required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    // Bangun objek update hanya dari field yang dikirim agar tidak menimpa data yang ada
    const updatePayload: Record<string, unknown> = {};
    if (profile !== undefined) updatePayload.profile = profile;
    if (packages !== undefined) updatePayload.package = packages;
    if (organizerId !== undefined) updatePayload.organizerId = organizerId;
    if (time !== undefined) updatePayload.time = new Date(time);
    if (status !== undefined) updatePayload.status = status;
    if (totalPrice !== undefined) updatePayload.totalPrice = Number(totalPrice);
    if (transaction !== undefined) updatePayload.transaction = transaction;
    if (customItem !== undefined) updatePayload.customItem = customItem;

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return Response.json({ message: "Order not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Success update order", data: updatedOrder },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
