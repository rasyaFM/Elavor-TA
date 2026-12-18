import connectMongoDB from "@/lib/mongodb";
import User from "@/models/user";
import { findBlacklisted } from "@/lib/blacklist";
import { auth } from "auth";
import type { TActorRole } from "@/lib/order-status";

export type TActor = {
  id: string;
  role: TActorRole;
  name: string;
  email: string;
};

/**
 * Pengguna yang sedang login, diverifikasi ke DATABASE (bukan hanya token JWT):
 *  - akun harus masih ada (akun yang sudah dihapus tidak bisa bertransaksi)
 *  - role diambil dari database, jadi perubahan role (mis. klien → organizer) langsung berlaku
 */
export async function getActor(): Promise<TActor | null> {
  const session = await auth();
  const sessionId = (session?.user as IUserSession | undefined)?.id;
  if (!sessionId) return null;

  await connectMongoDB();
  let user: any = null;
  try {
    user = await User.findById(sessionId).select("name email role status").lean();
  } catch {
    return null; // id tidak valid
  }
  if (!user || user.status === "blocked") return null; // akun dihapus/diblokir: tidak bisa bertransaksi
  // Email masuk blacklist (mis. entri manual) → ditolak. Admin dikecualikan agar tidak terkunci.
  if (user.role !== "admin" && (await findBlacklisted({ email: user.email }))) return null;

  return {
    id: String(user._id),
    role: (user.role as TActorRole) ?? "klien",
    name: user.name ?? "",
    email: user.email ?? "",
  };
}

type TOrderLike = { organizerId?: unknown; profile?: any };

export const isOrderOwner = (actor: TActor, order: TOrderLike) =>
  String(order.profile?.id ?? "") === actor.id;

export const isOrderOrganizer = (actor: TActor, order: TOrderLike) =>
  String(order.organizerId ?? "") === actor.id;

/** Admin: semua. Organizer: pesanan miliknya. Klien: pesanan yang ia buat. */
export function canViewOrder(actor: TActor, order: TOrderLike): boolean {
  if (actor.role === "admin") return true;
  if (actor.role === "organizer") return isOrderOrganizer(actor, order);
  return isOrderOwner(actor, order);
}

export const unauthorized = () => Response.json({ message: "Unauthorized" }, { status: 401 });
export const forbidden = (message = "Forbidden") => Response.json({ message }, { status: 403 });
