import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { NextRequest } from "next/server";
import { auth } from "auth";
import mongoose from "mongoose";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await Promise.resolve(params);
    const { id } = resolvedParams;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid user ID" }, { status: 400 });
    }

    const currentUser = session.user as { id?: string; role?: string };
    if (currentUser.id !== id) {
      return Response.json({ message: "Forbidden" }, { status: 403 });
    }

    await connectMongoDB();

    const user = await User.findByIdAndUpdate(
      id,
      { $set: { request: true } },
      { new: true }
    );

    if (!user) {
      return Response.json({ message: "User not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Success submit organizer request", user },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
