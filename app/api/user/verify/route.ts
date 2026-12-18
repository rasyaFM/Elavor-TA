import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { compareSync } from "bcrypt-ts";
import { findBlacklisted } from "@/lib/blacklist";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    // Wajib pakai .select("+password") karena di schema User password diset select: false
    const dataUser = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!dataUser || !dataUser.password) {
      return Response.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isValid = compareSync(password, dataUser.password);
    if (!isValid) {
      return Response.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Password benar, tetapi akun diblokir / email masuk blacklist → ditolak dengan kode khusus
    if (
      dataUser.status === "blocked" ||
      (dataUser.role !== "admin" && (await findBlacklisted({ email: dataUser.email })))
    ) {
      return Response.json(
        { message: "Akun ini telah diblokir.", code: "account_blocked" },
        { status: 403 }
      );
    }

    return Response.json({
      _id: dataUser._id.toString(),
      name: dataUser.name,
      email: dataUser.email,
      role: dataUser.role,
    });
  } catch (error) {
    console.error("Verify error:", error);
    return Response.json({ message: "Internal server error" }, { status: 500 });
  }
}
