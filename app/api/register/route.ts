import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { genSaltSync, hashSync } from "bcrypt-ts";
import { auth } from "auth";
import { BLOCKED_IDENTITY_MESSAGE, findBlacklisted } from "@/lib/blacklist";
import { isValidPhone, normalizePhone } from "@/lib/identity";
import mongoose from "mongoose";

const hashPass = (password: string) => {
  const salt = genSaltSync(10);
  return hashSync(password, salt);
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Pendaftaran publik (selalu role "klien"). Nomor telepon wajib agar sanksi blacklist dapat ditegakkan.
export async function POST(request: Request) {
  try {
    const { name, email, password, phone } = await request.json();

    if (!name || !email || !password || !phone) {
      return Response.json(
        { message: "Nama, email, nomor telepon, dan password wajib diisi" },
        { status: 400 }
      );
    }
    if (!EMAIL_PATTERN.test(String(email).trim())) {
      return Response.json({ message: "Format email tidak valid" }, { status: 400 });
    }
    if (!isValidPhone(phone)) {
      return Response.json({ message: "Format nomor telepon tidak valid" }, { status: 400 });
    }
    if (String(password).length < 6) {
      return Response.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    // Email / telepon yang masuk blacklist tidak boleh mendaftar lagi
    if (await findBlacklisted({ email, phone })) {
      return Response.json({ message: BLOCKED_IDENTITY_MESSAGE }, { status: 403 });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return Response.json(
        { message: "Email is already registered" },
        { status: 400 }
      );
    }

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      password: hashPass(password),
      role: "klien", // Dikunci agar user tidak bisa mendaftar langsung sebagai admin
    });

    return Response.json(
      {
        message: "Success created new user",
        data: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

// Ubah profil: pemilik akun atau admin.
export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { name, email, password, role, address, phone, _id } =
      await request.json();

    const currentUser = session.user as { id?: string; role?: string };
    const isAdmin = currentUser.role === "admin";
    const isOwner = currentUser.id === _id;

    if (!isAdmin && !isOwner) {
      return Response.json({ message: "Forbidden" }, { status: 403 });
    }

    if (!name || !email || !_id || !mongoose.Types.ObjectId.isValid(_id)) {
      return Response.json(
        { message: "ID, name, and email are required" },
        { status: 400 }
      );
    }
    if (!EMAIL_PATTERN.test(String(email).trim())) {
      return Response.json({ message: "Format email tidak valid" }, { status: 400 });
    }
    if (phone && !isValidPhone(phone)) {
      return Response.json({ message: "Format nomor telepon tidak valid" }, { status: 400 });
    }

    await connectMongoDB();

    const target = await User.findById(_id).select("email phone role status").lean();
    if (!target) return Response.json({ message: "User not found" }, { status: 404 });

    const newEmail = String(email).toLowerCase().trim();
    const emailChanged = newEmail !== target.email;
    const phoneChanged = phone !== undefined && normalizePhone(phone) !== normalizePhone(target.phone);

    // Perubahan email/telepon tidak boleh menuju identitas yang di-blacklist
    if (
      (emailChanged || phoneChanged) &&
      (await findBlacklisted({
        email: emailChanged ? newEmail : undefined,
        phone: phoneChanged ? phone : undefined,
      }))
    ) {
      return Response.json({ message: BLOCKED_IDENTITY_MESSAGE }, { status: 403 });
    }
    if (emailChanged && (await User.findOne({ email: newEmail, _id: { $ne: _id } }).lean())) {
      return Response.json({ message: "Email is already registered" }, { status: 400 });
    }

    const updateFields: Record<string, unknown> = {
      name: String(name).trim(),
      email: newEmail,
    };

    if (address !== undefined) updateFields.address = address;
    if (phone !== undefined) updateFields.phone = String(phone).trim();
    if (password) {
      if (String(password).length < 6) {
        return Response.json({ message: "Password must be at least 6 characters" }, { status: 400 });
      }
      updateFields.password = hashPass(password);
    }
    // Hanya admin yang boleh mengubah role, dan admin tidak boleh mengubah role dirinya sendiri
    if (isAdmin && role && role !== target.role) {
      if (currentUser.id === _id) {
        return Response.json({ message: "Admin tidak dapat mengubah role akunnya sendiri" }, { status: 400 });
      }
      if (!["klien", "organizer", "admin"].includes(role)) {
        return Response.json({ message: "Role tidak valid" }, { status: 400 });
      }
      updateFields.role = role;
    }

    const updatedUser = await User.findByIdAndUpdate(_id, updateFields, {
      new: true,
    });

    return Response.json(
      { message: "Success edit user", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
