import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { NextRequest } from "next/server";
import { auth } from "auth";
import { getActor } from "@/lib/access";
import Order from "@/models/order";
import mongoose from "mongoose";

// Pendaftaran akun hanya lewat POST /api/register (satu pintu, dengan validasi blacklist).

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const currentUser = session?.user as { role?: string } | undefined;

    if (!session || currentUser?.role !== "admin") {
      return Response.json({ message: "Forbidden: Admin only" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "0", 10);
    const limit = parseInt(searchParams.get("limit") || "0", 10);

    await connectMongoDB();

    if (page > 0 && limit > 0) {
      const startIndex = (page - 1) * limit;
      const totalRecords = await User.countDocuments();

      const next =
        page * limit < totalRecords ? { page: page + 1, limit } : undefined;
      const previous =
        startIndex > 0 && startIndex <= totalRecords
          ? { page: page - 1, limit }
          : undefined;

      const allUser = await User.find().limit(limit).skip(startIndex).lean();
      return Response.json({
        next,
        previous,
        totalRecords,
        userDatas: allUser,
      });
    }

    const allUser = await User.find().lean();
    return Response.json({ userDatas: allUser });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unauthorized";
    return Response.json({ message }, { status: 500 });
  }
}

// Hapus akun KLIEN (admin). Organizer dihapus lewat /api/admin/organizer/[id] (ada pengecekan pesanan aktif).
export async function DELETE(request: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) return Response.json({ message: "Unauthorized" }, { status: 401 });
    if (actor.role !== "admin") {
      return Response.json({ message: "Forbidden: Admin only" }, { status: 403 });
    }

    const { _id } = await request.json();
    if (!_id || !mongoose.Types.ObjectId.isValid(_id)) {
      return Response.json({ message: "_id required" }, { status: 400 });
    }
    if (_id === actor.id) {
      return Response.json({ message: "Anda tidak dapat menghapus akun sendiri" }, { status: 400 });
    }

    await connectMongoDB();
    const target = await User.findById(_id).select("role").lean();
    if (!target) return Response.json({ message: "User not found" }, { status: 404 });
    if (target.role === "admin") {
      return Response.json({ message: "Akun admin tidak dapat dihapus dari sini" }, { status: 403 });
    }
    if (target.role === "organizer") {
      return Response.json(
        { message: "Gunakan menu Organizer untuk menghapus organizer." },
        { status: 400 }
      );
    }

    // Klien dengan pesanan yang masih berjalan tidak boleh dihapus
    const active = await Order.countDocuments({
      "profile.id": _id,
      status: { $in: ["Requested", "Accepted", "Paid"] },
    });
    if (active > 0) {
      return Response.json(
        { message: `Klien masih memiliki ${active} pesanan aktif. Selesaikan atau batalkan dulu, atau gunakan blokir.` },
        { status: 409 }
      );
    }

    const status = await User.deleteOne({ _id });
    return Response.json({ message: "Success delete user", status }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
