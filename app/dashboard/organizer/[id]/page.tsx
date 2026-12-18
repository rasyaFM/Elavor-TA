import { requireRole } from "@/lib/guards";
import OrganizerDetail from "@/components/module/dashboard/organizer/OrganizerDetail";

export const metadata = { title: "Detail Organizer" };

// Halaman hanya memanggil komponen.
export default async function Page() {
  await requireRole(["admin"]); // halaman khusus admin
  return <OrganizerDetail />;
}
