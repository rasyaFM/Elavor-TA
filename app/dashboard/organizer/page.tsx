import { requireRole } from "@/lib/guards";
import OrganizerManager from "@/components/module/dashboard/organizer/OrganizerManager";

export const metadata = { title: "Organizer" };

// Halaman hanya memanggil komponen.
export default async function Page() {
  await requireRole(["admin"]); // halaman khusus admin
  return <OrganizerManager />;
}
