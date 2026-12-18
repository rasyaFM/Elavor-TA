import { auth } from "@/auth";
import { redirect } from "next/navigation";

type TRole = "admin" | "organizer";

/**
 * Pengaman halaman dashboard di sisi server.
 * Belum login → ke halaman login; role tidak sesuai → kembali ke ringkasan dashboard.
 * (Data tetap dilindungi ulang oleh masing-masing API.)
 */
export async function requireRole(roles: TRole[]) {
  const session = await auth();
  const user = session?.user as IUserSession | undefined;
  if (!user) redirect("/login?callbackUrl=/dashboard");
  if (!roles.includes(user.role as TRole)) redirect("/dashboard");
  return user;
}
