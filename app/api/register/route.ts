import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { genSaltSync, hashSync } from "bcrypt-ts";
import { auth } from "auth";

const hashPass = (password: string) => {
  const salt = genSaltSync(10);
  return hashSync(password, salt);
};

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return Response.json(
        { message: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { message: "Password must be at least 6 characters" },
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

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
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

    if (!name || !email || !_id) {
      return Response.json(
        { message: "ID, name, and email are required" },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const updateFields: Record<string, unknown> = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
    };

    if (address !== undefined) updateFields.address = address;
    if (phone !== undefined) updateFields.phone = phone;
    if (password) updateFields.password = hashPass(password);
    // Hanya admin yang diizinkan mengubah role user
    if (isAdmin && role) updateFields.role = role;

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
