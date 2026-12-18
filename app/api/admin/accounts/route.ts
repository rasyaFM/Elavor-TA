import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import Package from "@/models/package";
import User from "@/models/user";
import { forbidden, getActor, unauthorized } from "@/lib/access";
import { NextRequest } from "next/server";

const escapeRegex = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ACTIVE = ["Requested", "Accepted", "Paid"];

// Daftar akun untuk admin. ?view=requests | organizers | clients   &q=<cari>
// requests   : klien yang mengajukan diri menjadi organizer
// organizers : organizer + jumlah paket & pesanan
// clients    : akun klien
export async function GET(request: NextRequest) {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role !== "admin") return forbidden();

    const view = request.nextUrl.searchParams.get("view") ?? "organizers";
    const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
    await connectMongoDB();

    const filter: Record<string, unknown> =
      view === "requests"
        ? { role: "klien", request: true }
        : view === "clients"
        ? { role: "klien" }
        : view === "owners"
        ? { role: { $in: ["organizer", "admin"] } }
        : { role: "organizer" };

    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).limit(300).lean();

    let counts: Record<string, { packages: number; orders: number; active: number }> = {};
    if (view === "organizers" && users.length) {
      const ids = users.map((u) => String(u._id));
      const [pk, od] = await Promise.all([
        Package.aggregate([{ $match: { userId: { $in: ids } } }, { $group: { _id: "$userId", n: { $sum: 1 } } }]),
        Order.aggregate([
          { $match: { organizerId: { $in: ids } } },
          {
            $group: {
              _id: "$organizerId",
              n: { $sum: 1 },
              active: { $sum: { $cond: [{ $in: ["$status", ACTIVE] }, 1, 0] } },
            },
          },
        ]),
      ]);
      counts = Object.fromEntries(ids.map((id) => [id, { packages: 0, orders: 0, active: 0 }]));
      pk.forEach((r: any) => (counts[r._id].packages = r.n));
      od.forEach((r: any) => {
        counts[r._id].orders = r.n;
        counts[r._id].active = r.active;
      });
    }

    const [requests, organizers, clients] = await Promise.all([
      User.countDocuments({ role: "klien", request: true }),
      User.countDocuments({ role: "organizer" }),
      User.countDocuments({ role: "klien" }),
    ]);

    return Response.json({
      accounts: users.map((u) => ({
        _id: String(u._id),
        name: u.name,
        email: u.email,
        phone: u.phone ?? "",
        role: u.role,
        status: u.status ?? "active",
        request: !!u.request,
        createdAt: (u as any).createdAt,
        ...(counts[String(u._id)] ?? {}),
      })),
      tabs: { requests, organizers, clients },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
