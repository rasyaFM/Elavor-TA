import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import { forbidden, getActor, unauthorized } from "@/lib/access";
import { NextRequest } from "next/server";

// Daftar pesanan milik satu pengguna (untuk halaman profil).
// Hanya pemilik akun itu sendiri atau admin yang boleh melihat.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();

    const { id } = await params;
    if (actor.role !== "admin" && actor.id !== id) return forbidden();

    await connectMongoDB();
    // Sebelumnya memakai findOne sehingga hanya 1 pesanan yang tampil di profil.
    const result = await Order.find({ "profile.id": id }).sort({ createdAt: -1 });
    return Response.json({ orderDatas: result });
  } catch (error) {
    if (error instanceof Error) {
      return Response.json({ message: "Error", error: error.message }, { status: 500 });
    }
    return Response.json({ message: "Error", error }, { status: 500 });
  }
}
