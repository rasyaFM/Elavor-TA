import connectMongoDB from "@/lib/mongodb";
import Package from "@/models/package";
import User from "@/models/user";
import mongoose from "mongoose";
import { NextRequest } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Next.js 15+/16: params adalah Promise dan WAJIB di-await.
  // Sebelumnya `const { id } = params` menghasilkan id = undefined sehingga detail paket gagal dimuat.
  const { id } = await params;
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json("Data Not Found", { status: 400 });
    }
    await connectMongoDB();
    const result = await Package.findOne({ _id: id });
    if (result) {
      const owner = await User.findById(result.userId).select("status").lean();
      if (owner?.status === "blocked") {
        return Response.json("Data Not Found", { status: 400 });
      }
      return Response.json({ packageDatas: result });
    }
    return Response.json("Data Not Found", {
      status: 400,
    });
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
