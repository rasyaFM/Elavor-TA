import { requireRole } from "@/lib/guards";
import BlacklistManager from "@/components/module/dashboard/blacklist/BlacklistManager";

export const metadata = { title: "Blacklist" };

// Halaman hanya memanggil komponen.
export default async function Page() {
  await requireRole(["admin"]); // halaman khusus admin
  return <BlacklistManager />;
}
