import connectMongoDB from "@/lib/mongodb";
import Blacklist from "@/models/blacklist";
import User from "@/models/user";
import { forbidden, getActor, unauthorized } from "@/lib/access";
import { isValidPhone, normalizeEmail, normalizePhone } from "@/lib/identity";
import mongoose from "mongoose";
import { NextRequest } from "next/server";

const escapeRegex = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Seluruh endpoint ini khusus ADMIN.
async function requireAdmin() {
  const actor = await getActor();
  if (!actor) return { error: unauthorized() };
  if (actor.role !== "admin") return { error: forbidden("Hanya admin yang dapat mengelola blacklist.") };
  return { actor };
}

// Daftar blacklist (?q= mencari nama / email / telepon)
export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;
    await connectMongoDB();

    const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
    const filter: Record<string, unknown> = {};
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      const digits = normalizePhone(q);
      filter.$or = [
        { name: rx },
        { email: rx },
        { reason: rx },
        ...(digits.length >= 5 ? [{ phone: new RegExp(escapeRegex(digits)) }] : []),
      ];
    }
    const entries = await Blacklist.find(filter).sort({ createdAt: -1 }).limit(300).lean();
    return Response.json({ entries });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

// Blokir akun yang ada (userId) ATAU tambah entri manual (email dan/atau phone).
export async function POST(request: NextRequest) {
  try {
    const { actor, error } = await requireAdmin();
    if (error || !actor) return error!;

    const body = await request.json();
    const reason = String(body?.reason ?? "").trim();
    if (reason.length < 3 || reason.length > 500) {
      return Response.json({ message: "Alasan sanksi wajib diisi (3–500 karakter)." }, { status: 400 });
    }

    await connectMongoDB();

    let entry: Record<string, string | undefined>;

    if (body?.userId) {
      if (!mongoose.Types.ObjectId.isValid(body.userId)) {
        return Response.json({ message: "userId tidak valid." }, { status: 400 });
      }
      const target = await User.findById(body.userId).select("name email phone role status").lean();
      if (!target) return Response.json({ message: "Akun tidak ditemukan." }, { status: 404 });
      if (target.role === "admin" || String(target._id) === actor.id) {
        return Response.json({ message: "Akun admin tidak dapat diblokir." }, { status: 403 });
      }
      entry = {
        email: normalizeEmail(target.email),
        phone: normalizePhone(target.phone) || undefined,
        name: target.name,
        role: target.role,
        userId: String(target._id),
      };
    } else {
      const email = body?.email ? String(body.email).trim() : "";
      const phone = body?.phone ? String(body.phone).trim() : "";
      if (!email && !phone) {
        return Response.json({ message: "Isi email atau nomor telepon." }, { status: 400 });
      }
      if (email && !EMAIL_PATTERN.test(email)) {
        return Response.json({ message: "Format email tidak valid." }, { status: 400 });
      }
      if (phone && !isValidPhone(phone)) {
        return Response.json({ message: "Format nomor telepon tidak valid." }, { status: 400 });
      }
      entry = {
        email: email ? normalizeEmail(email) : undefined,
        phone: phone ? normalizePhone(phone) : undefined,
        name: String(body?.name ?? "").trim().slice(0, 100),
      };
    }

    // Identitas yang sama dengan akun ADMIN tidak boleh di-blacklist (mencegah admin terkunci,
    // termasuk lewat kemiripan penulisan Gmail atau nomor telepon yang sama).
    const admins = await User.find({ role: "admin" }).select("email phone").lean();
    const clash = admins.some(
      (a) =>
        (entry.email && normalizeEmail(a.email) === entry.email) ||
        (entry.phone && normalizePhone(a.phone) === entry.phone)
    );
    if (clash) {
      return Response.json(
        { message: "Email/telepon ini sama dengan akun admin dan tidak dapat di-blacklist." },
        { status: 403 }
      );
    }

    // Jangan buat entri ganda untuk identitas yang sama
    const duplicate = await Blacklist.findOne({
      $or: [
        ...(entry.email ? [{ email: entry.email }] : []),
        ...(entry.phone ? [{ phone: entry.phone }] : []),
      ],
    }).lean();
    if (duplicate) {
      return Response.json({ message: "Email atau nomor telepon ini sudah ada di blacklist." }, { status: 409 });
    }

    const created = await Blacklist.create({ ...entry, reason, blockedBy: actor.id });

    // Akun yang cocok langsung ditandai diblokir (tidak bisa login / bertransaksi)
    if (entry.userId) {
      await User.updateOne({ _id: entry.userId }, { $set: { status: "blocked" } });
    } else if (entry.email) {
      await User.updateMany(
        { email: entry.email, role: { $ne: "admin" } },
        { $set: { status: "blocked" } }
      );
    }

    return Response.json({ message: "Berhasil ditambahkan ke blacklist.", data: created }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

// Cabut sanksi: hapus entri dan aktifkan kembali akun yang terkait.
export async function DELETE(request: NextRequest) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { _id } = await request.json();
    if (!_id || !mongoose.Types.ObjectId.isValid(_id)) {
      return Response.json({ message: "_id required" }, { status: 400 });
    }
    await connectMongoDB();

    const entry = await Blacklist.findByIdAndDelete(_id).lean();
    if (!entry) return Response.json({ message: "Entri tidak ditemukan." }, { status: 404 });

    if (entry.userId) {
      await User.updateOne({ _id: entry.userId }, { $set: { status: "active" } });
    }
    return Response.json({ message: "Sanksi dicabut." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
