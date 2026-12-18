import connectMongoDB from "@/lib/mongodb";
import Blacklist from "@/models/blacklist";
import Order from "@/models/order";
import Package from "@/models/package";
import User from "@/models/user";
import { forbidden, getActor, unauthorized } from "@/lib/access";
import { normalizeEmail, normalizePhone } from "@/lib/identity";
import mongoose from "mongoose";
import { NextRequest } from "next/server";

const ACTIVE = ["Requested", "Accepted", "Paid"];

async function guard(params: Promise<{ id: string }>) {
  const actor = await getActor();
  if (!actor) return { error: unauthorized() };
  if (actor.role !== "admin") return { error: forbidden() };
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { error: Response.json({ message: "ID tidak valid" }, { status: 400 }) };
  }
  await connectMongoDB();
  return { actor, id };
}

// Profil organizer + ringkasan (untuk halaman detail admin)
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const g = await guard(params);
    if (g.error) return g.error;
    const user = await User.findById(g.id).lean();
    if (!user || user.role !== "organizer") {
      return Response.json({ message: "Organizer tidak ditemukan" }, { status: 404 });
    }
    const [packages, byStatus] = await Promise.all([
      Package.countDocuments({ userId: g.id }),
      Order.aggregate([{ $match: { organizerId: g.id } }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);
    return Response.json({
      organizer: {
        _id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone ?? "",
        address: user.address ?? "",
        status: user.status ?? "active",
        createdAt: (user as any).createdAt,
      },
      stats: {
        packages,
        orders: Object.fromEntries(byStatus.map((r: any) => [r._id, r.n])),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

// Putuskan permintaan menjadi organizer: { action: "approve" | "reject" }
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const g = await guard(params);
    if (g.error) return g.error;
    const { action } = await request.json();
    if (action !== "approve" && action !== "reject") {
      return Response.json({ message: "action harus approve atau reject" }, { status: 400 });
    }

    const user = await User.findById(g.id).select("role request status").lean();
    if (!user) return Response.json({ message: "Akun tidak ditemukan" }, { status: 404 });
    if (user.role !== "klien" || !user.request) {
      return Response.json({ message: "Akun ini tidak sedang mengajukan menjadi organizer" }, { status: 409 });
    }
    if (action === "approve" && user.status === "blocked") {
      return Response.json({ message: "Akun diblokir dan tidak dapat disetujui" }, { status: 409 });
    }

    await User.updateOne(
      { _id: g.id },
      { $set: action === "approve" ? { role: "organizer", request: false } : { request: false } }
    );
    return Response.json({
      message: action === "approve" ? "Permintaan disetujui. Akun kini menjadi organizer." : "Permintaan ditolak.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

// Hapus organizer (beserta paketnya). Pesanan lama tetap tersimpan sebagai riwayat.
// Ditolak bila masih ada pesanan aktif. Opsional: { blacklist: true, reason } sekaligus sanksi.
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const g = await guard(params);
    if (g.error) return g.error;
    const body = await request.json().catch(() => ({}));

    const user = await User.findById(g.id).select("name email phone role").lean();
    if (!user || user.role !== "organizer") {
      return Response.json({ message: "Organizer tidak ditemukan" }, { status: 404 });
    }

    const active = await Order.countDocuments({ organizerId: g.id, status: { $in: ACTIVE } });
    if (active > 0) {
      return Response.json(
        {
          message: `Organizer masih memiliki ${active} pesanan aktif. Batalkan/selesaikan dulu, atau gunakan blokir.`,
        },
        { status: 409 }
      );
    }

    if (body?.blacklist) {
      const reason = String(body?.reason ?? "").trim();
      if (reason.length < 3) {
        return Response.json({ message: "Alasan sanksi wajib diisi." }, { status: 400 });
      }
      const email = normalizeEmail(user.email);
      const phone = normalizePhone(user.phone) || undefined;
      const exists = await Blacklist.findOne({ $or: [{ email }, ...(phone ? [{ phone }] : [])] }).lean();
      if (!exists) {
        await Blacklist.create({
          email,
          phone,
          name: user.name,
          role: "organizer",
          userId: g.id,
          reason,
          blockedBy: g.actor!.id,
        });
      }
    }

    const removed = await Package.deleteMany({ userId: g.id });
    await User.deleteOne({ _id: g.id });
    return Response.json({ message: "Organizer dihapus.", deletedPackages: removed.deletedCount });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
