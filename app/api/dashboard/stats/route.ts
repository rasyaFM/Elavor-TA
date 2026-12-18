import connectMongoDB from "@/lib/mongodb";
import Order from "@/models/order";
import Package from "@/models/package";
import User from "@/models/user";
import { forbidden, getActor, unauthorized } from "@/lib/access";

// Ringkasan dashboard. Admin: seluruh platform. Organizer: hanya miliknya sendiri.
export async function GET() {
  try {
    const actor = await getActor();
    if (!actor) return unauthorized();
    if (actor.role === "klien") return forbidden();
    await connectMongoDB();

    const isAdmin = actor.role === "admin";
    const match = isAdmin ? {} : { organizerId: actor.id };

    const [byStatus, revenue, recentOrders, packages] = await Promise.all([
      Order.aggregate([{ $match: match }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: match },
        { $unwind: "$transaction" },
        { $match: { "transaction.status": "Paid" } },
        { $group: { _id: null, total: { $sum: "$transaction.price" } } },
      ]),
      Order.find(match)
        .sort({ createdAt: -1 })
        .limit(5)
        .select("package.name profile.name status totalPrice time createdAt")
        .lean(),
      Package.countDocuments(isAdmin ? {} : { userId: actor.id }),
    ]);

    const orders = Object.fromEntries(byStatus.map((r: any) => [r._id, r.n]));
    const result: Record<string, unknown> = {
      role: actor.role,
      packages,
      orders,
      totalOrders: Object.values(orders).reduce((a: number, b: any) => a + b, 0),
      revenue: revenue[0]?.total ?? 0,
      recentOrders,
    };

    if (isAdmin) {
      const [clients, organizers, pendingRequests, blocked, pendingList] = await Promise.all([
        User.countDocuments({ role: "klien" }),
        User.countDocuments({ role: "organizer" }),
        User.countDocuments({ role: "klien", request: true }),
        User.countDocuments({ status: "blocked" }),
        User.find({ role: "klien", request: true })
          .sort({ updatedAt: -1 })
          .limit(5)
          .select("name email")
          .lean(),
      ]);
      Object.assign(result, { clients, organizers, pendingRequests, blocked, pendingList });
    }

    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return Response.json({ message: "Error", error: message }, { status: 500 });
  }
}
