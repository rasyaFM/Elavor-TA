import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { genSaltSync, hashSync } from "bcrypt-ts";
import { NextRequest } from "next/server";
import { auth } from "auth";

const hashPass = (password: string) => {
  const salt = genSaltSync(10);
  return hashSync(password, salt);
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const name = formData.get("name")?.toString();
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();
    const address = formData.get("address")?.toString() || undefined;
    const phone = formData.get("phone")?.toString() || undefined;
    const image = formData.get("image")?.toString() || undefined;

    if (!name || !email || !password) {
      return Response.json(
        { message: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return Response.json(
        { message: "Email is already registered" },
        { status: 400 }
      );
    }

    const data = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashPass(password),
      role: "klien",
      address,
      phone,
      image,
    });

    return Response.json(
      {
        message: "Success created new user",
        data: {
          _id: data._id,
          name: data.name,
          email: data.email,
          role: data.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}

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

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    const currentUser = session?.user as { role?: string } | undefined;

    if (!session || currentUser?.role !== "admin") {
      return Response.json({ message: "Forbidden: Admin only" }, { status: 403 });
    }

    const { _id } = await request.json();
    if (!_id) {
      return Response.json({ message: "_id required" }, { status: 400 });
    }

    await connectMongoDB();
    const status = await User.deleteOne({ _id });

    return Response.json(
      { message: "Success delete user", status },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
