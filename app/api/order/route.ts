import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import Package from "@/models/package";
import User from "@/models/user";
import { BLOCKED_IDENTITY_MESSAGE, findBlacklisted } from "@/lib/blacklist";
import { buildOrder, type TPackageSource } from "@/lib/order-validation";
import { forbidden, getActor, unauthorized } from "@/lib/access";
import { hasPaid } from "@/lib/order-status";
import mongoose from "mongoose";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // 1) Wajib punya akun & login. Akun diverifikasi ke database (bukan hanya token).
    const actor = await getActor();
    if (!actor) return unauthorized();

    // 2) Hanya klien yang boleh memesan: pemesan dan penyedia jasa harus pihak yang berbeda
    //    dan masing-masing dapat dipertanggungjawabkan.
    if (actor.role !== "klien") {
      return forbidden("Hanya akun klien yang dapat membuat pesanan.");
    }

    const body = await request.json();
    const packageId = body?.packages?.id;
    if (!packageId || !mongoose.Types.ObjectId.isValid(packageId)) {
      return Response.json({ message: "Paket tidak valid." }, { status: 400 });
    }

    await connectMongoDB();

    // 3) Harga, nama, dan organizer SELALU dari database, bukan dari browser.
    const pkg = await Package.findById(packageId).lean();
    if (!pkg) {
      return Response.json({ message: "Paket tidak ditemukan." }, { status: 404 });
    }

    // Organizer yang diblokir tidak dapat menerima pesanan baru
    const owner = await User.findById(pkg.userId).select("status").lean();
    if (!owner || owner.status === "blocked") {
      return Response.json({ message: "Paket ini sedang tidak tersedia." }, { status: 409 });
    }

    // Nomor telepon yang masuk daftar blacklist tidak boleh dipakai untuk memesan
    if (await findBlacklisted({ phone: body?.profile?.phone })) {
      return Response.json({ message: BLOCKED_IDENTITY_MESSAGE }, { status: 403 });
    }

    // 4) Validasi + hitung ulang total, termin, dan item di server.
    const built = buildOrder(body, pkg as unknown as TPackageSource, {
      id: actor.id,
      name: actor.name,
      email: actor.email,
    });
    if (!built.ok) {
      return Response.json({ message: built.message }, { status: built.status });
    }
    const order = built.value;

    const data = await Order.create({
      profile: order.profile,
      package: order.package,
      organizerId: order.organizerId,
      time: order.time,
      status: "Requested",
      totalPrice: order.totalPrice,
      transaction: order.transaction,
      customItem: order.customItem,
    });
    return Response.json({ message: "Success created new order", data }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return Response.json({ message: "Error", error: error.message }, { status: 500 });
    }
    return Response.json({ message: "Error", error }, { status: 500 });
  }
}

// Daftar pesanan untuk dashboard.
//  - admin     : semua pesanan (boleh menyaring dengan ?id=<organizerId>)
//  - organizer : HANYA pesanan miliknya (parameter ?id diabaikan, diambil dari login)
//  - klien     : tidak punya akses (gunakan /api/order/user/[id])
export async function GET(request: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role === "klien") return forbidden();

    const searchParams = request.nextUrl.searchParams;
    const filter: Record<string, string> = {};
    if (actor.role === "organizer") {
      filter.organizerId = actor.id;
    } else {
      const idOrganizer = searchParams.get("id");
      if (idOrganizer) filter.organizerId = idOrganizer;
    }

    const page = parseInt(searchParams.get("page") as string);
    const limit = parseInt(searchParams.get("limit") as string);

    if (page && limit) {
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
      const totalRecords = await Order.countDocuments(filter);
      const next = endIndex < totalRecords ? { page: page + 1, limit } : undefined;
      const previous =
        startIndex > 0 && startIndex <= totalRecords ? { page: page - 1, limit } : undefined;

      const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(limit).skip(startIndex);
      return Response.json({ next, previous, totalRecords, userDatas: orders });
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return Response.json({ orderDatas: orders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

// Hapus pesanan: HANYA admin, dan tidak boleh jika sudah ada pembayaran (catatan keuangan harus utuh).
// Untuk membatalkan pesanan yang berjalan gunakan perubahan status "Cancelled".
export async function DELETE(request: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role !== "admin") return forbidden("Hanya admin yang dapat menghapus pesanan.");

    const { _id } = await request.json();
    if (!_id || !mongoose.Types.ObjectId.isValid(_id)) {
      return Response.json({ message: "_id required" }, { status: 400 });
    }
    await connectMongoDB();

    const order = await Order.findById(_id).lean();
    if (!order) return Response.json({ message: "Order not found" }, { status: 404 });
    if (hasPaid(order.transaction)) {
      return Response.json(
        { message: "Pesanan yang sudah memiliki pembayaran tidak boleh dihapus. Ubah statusnya menjadi Cancelled." },
        { status: 409 }
      );
    }

    const status = await Order.deleteOne({ _id });
    return Response.json({ message: "Success delete order", status }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      return Response.json({ message: "Error", error: error.message }, { status: 500 });
    }
    return Response.json({ message: "Error", error }, { status: 500 });
  }
}
