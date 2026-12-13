import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import { NextRequest } from "next/server";
import { forbidden, getActor, isOrderOrganizer, isOrderOwner, unauthorized } from "@/lib/access";
import { allowedNextStatuses, hasPaid, type TActorRole } from "@/lib/order-status";
import mongoose from "mongoose";

// Mengubah STATUS pesanan sesuai alur di lib/order-status.ts.
// Field lain (harga, termin, profil, organizer, item) sengaja TIDAK bisa diubah lewat endpoint ini.
export async function PUT(request: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();

    const { orderId, status } = await request.json();
    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId) || typeof status !== "string") {
      return Response.json({ message: "orderId dan status wajib diisi." }, { status: 400 });
    }

    await connectMongoDB();
    const order = await Order.findById(orderId);
    if (!order) return Response.json({ message: "Order not found" }, { status: 404 });

    // Peran yang berlaku untuk pesanan INI
    let role: TActorRole | null = null;
    if (actor.role === "admin") role = "admin";
    else if (actor.role === "organizer" && isOrderOrganizer(actor, order)) role = "organizer";
    else if (isOrderOwner(actor, order)) role = "klien";
    if (!role) return forbidden();

    const allowed = allowedNextStatuses(role, order.status, hasPaid(order.transaction));
    if (!allowed.includes(status as any)) {
      return Response.json(
        { message: `Perubahan status dari "${order.status}" ke "${status}" tidak diizinkan.` },
        { status: 409 }
      );
    }

    order.status = status as any;
    await order.save();

    return Response.json({ message: "Success update order", data: order }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
