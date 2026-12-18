import connectMongoDB from "@/lib/mongodb";
import Package from "@/models/package";
import User from "@/models/user";
import { forbidden, getActor, unauthorized } from "@/lib/access";
import mongoose from "mongoose";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // Hanya admin/organizer (diverifikasi ke database) yang boleh membuat paket.
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role !== "admin" && actor.role !== "organizer") return forbidden("Access denied");

    const { image, userId, name, price, category, desc, cusItem } =
      await request.json();

    if (!name || !price || !desc)
      return Response.json(
        { message: "name, price, and decs required" },
        { status: 400 }
      );

    // Pemilik paket = akun yang login. Admin boleh membuatkan untuk organizer lain.
    let ownerId = actor.id;
    if (actor.role === "admin" && userId && userId !== actor.id) {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return Response.json({ message: "User id not found" }, { status: 400 });
      }
      await connectMongoDB();
      const owner = await User.findById(userId).select("role").lean();
      if (!owner || (owner.role !== "organizer" && owner.role !== "admin")) {
        return Response.json({ message: "User id not found" }, { status: 400 });
      }
      ownerId = userId;
    }

    await connectMongoDB();
    const data = await Package.create({
      userId: ownerId,
      name,
      price,
      description: desc,
      category,
      customItem: cusItem,
      image,
    });

    return Response.json(
      { message: "Success created new package", data },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return Response.json(
        { message: "Error", error: error.message },
        { status: 500 }
      );
    }
    return Response.json({ message: "Error", error }, { status: 500 });
  }
}

// Katalog publik: paket milik organizer yang DIBLOKIR tidak ditampilkan.
//  - ?id=<organizerId> : paket milik satu organizer (dashboard)
//  - ?all=1            : semua paket TERMASUK organizer terblokir (khusus admin)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const organizerId = searchParams.get("id");
    const page = parseInt(searchParams.get("page") as string);
    const limit = parseInt(searchParams.get("limit") as string);
    await connectMongoDB();

    let filter: Record<string, unknown> = {};
    if (organizerId) {
      filter = { userId: organizerId };
    } else {
      let includeBlocked = false;
      if (searchParams.get("all") === "1") {
        const actor = await getActor();
        includeBlocked = actor?.role === "admin";
      }
      if (!includeBlocked) {
        const blockedIds = (await User.find({ status: "blocked" }).select("_id").lean()).map((u) =>
          String(u._id)
        );
        if (blockedIds.length) filter = { userId: { $nin: blockedIds } };
      }
    }

    if (page && limit) {
      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;
      const totalRecords = await Package.countDocuments(filter);
      const next = endIndex < totalRecords ? { page: page + 1, limit } : undefined;
      const previous =
        startIndex > 0 && startIndex <= totalRecords ? { page: page - 1, limit } : undefined;
      const packages = await Package.find(filter).sort({ createdAt: -1 }).limit(limit).skip(startIndex);
      return Response.json({ next, previous, totalRecords, packageDatas: packages });
    }

    const packages = await Package.find(filter).sort({ createdAt: -1 });
    return Response.json({ packageDatas: packages });
  } catch (error) {
    // Sebelumnya semua error disamarkan sebagai "401 Unauthorized" sehingga penyebab asli tidak terlihat.
    console.error("GET /api/package error:", error);
    return Response.json(
      { message: "Gagal memuat paket", error: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role !== "admin" && actor.role !== "organizer") return forbidden();

    const { _id } = await request.json();
    if (!_id || !mongoose.Types.ObjectId.isValid(_id))
      return Response.json({ message: "_id required" }, { status: 400 });
    await connectMongoDB();

    const pkg = await Package.findById(_id).select("userId").lean();
    if (!pkg) return Response.json({ message: "Package not found" }, { status: 404 });
    // Organizer hanya boleh menghapus paket miliknya sendiri
    if (actor.role !== "admin" && String(pkg.userId) !== actor.id) return forbidden();

    const status = await Package.deleteOne({ _id });
    return Response.json(
      { message: "Success delete package", status },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return Response.json(
        { message: "Error", error: error.message },
        { status: 500 }
      );
    }
    return Response.json({ message: "Error", error }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role !== "admin" && actor.role !== "organizer") return forbidden();

    const { _id, image, name, price, category, desc, cusItem } =
      await request.json();

    if (!_id || !mongoose.Types.ObjectId.isValid(_id))
      return Response.json({ message: "_id required" }, { status: 400 });
    await connectMongoDB();

    const existing = await Package.findById(_id).select("userId").lean();
    if (!existing) return Response.json({ message: "Package not found" }, { status: 404 });
    // Organizer hanya boleh mengubah paket miliknya sendiri
    if (actor.role !== "admin" && String(existing.userId) !== actor.id) return forbidden();

    const user = await Package.findByIdAndUpdate(_id, {
      name,
      image,
      price,
      category,
      description: desc,
      customItem: cusItem,
    });

    return Response.json(
      { message: "Success edit package", user },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      return Response.json(
        { message: "Error", error: error.message },
        { status: 500 }
      );
    }
    return Response.json({ message: "Error", error }, { status: 500 });
  }
}
