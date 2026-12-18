import { requireRole } from "@/lib/guards";
import ClientManager from "@/components/module/dashboard/user/ClientManager";

export const metadata = { title: "Klien" };

// Halaman hanya memanggil komponen.
export default async function Page() {
  await requireRole(["admin"]); // halaman khusus admin
  return <ClientManager />;
}
