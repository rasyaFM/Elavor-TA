import { auth } from "@/auth";
import PackageTable from "@/components/module/dashboard/package/PackageTable";
import { redirect } from "next/navigation";

export default async function DashboardPackagePage() {
  const session = await auth();
  const user = session?.user as IUserSession | undefined;

  if (!user || (user.role !== "admin" && user.role !== "organizer")) {
    redirect("/");
  }

  return (
    <div className="space-y-4">
      <div className="border-b border-gray-100 pb-3">
        <h1 className="text-xl font-bold text-gray-800">Package Management</h1>
        <p className="text-sm text-gray-500">
          Tambah, ubah, dan atur paket layanan acara beserta opsi add-ons.
        </p>
      </div>
      <PackageTable />
    </div>
  );
}
