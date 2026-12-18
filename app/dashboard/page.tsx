import DashboardOverview from "@/components/module/dashboard/DashboardOverview";

export const metadata = { title: "Dashboard" };

// Halaman hanya memanggil komponen (layout sudah menjaga akses admin/organizer)
export default function DashboardPage() {
  return <DashboardOverview />;
}
