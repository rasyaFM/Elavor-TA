import { auth } from "@/auth";
import OrderTable from "@/components/module/dashboard/order/OrderTable";
import { redirect } from "next/navigation";

export default async function DashboardOrderPage() {
  const session = await auth();
  const user = session?.user as IUserSession | undefined;

  if (!user || (user.role !== "admin" && user.role !== "organizer")) {
    redirect("/");
  }

  return (
    <div className="space-y-4">
      <div className="border-b border-gray-100 pb-3">
        <h1 className="text-xl font-bold text-gray-800">Order Management</h1>
        <p className="text-sm text-gray-500">
          Pantau pesanan masuk, konfirmasi jadwal acara, dan status pembayaran termin.
        </p>
      </div>
      <OrderTable />
    </div>
  );
}
