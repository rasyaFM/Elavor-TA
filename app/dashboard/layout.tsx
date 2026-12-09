import { auth } from "@/auth";
import { Boxes, Menu, SendToBack, UserCog } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import React from "react";

export default async function DashboardLayout({
  children,
}: Readonly<React.PropsWithChildren>) {
  const session = await auth();
  const user = session?.user as IUserSession | undefined;

  // Blokir akses dashboard jika belum login atau bukan admin/organizer
  if (!user || (user.role !== "admin" && user.role !== "organizer")) {
    redirect("/");
  }

  const isAdmin = user.role === "admin";

  return (
    <div className="drawer lg:drawer-open rounded-2xl overflow-hidden border border-gray-100 bg-white shadow-sm min-h-[75vh]">
      <input id="dashboard-drawer" type="checkbox" className="drawer-toggle" />

      {/* Konten Utama Dashboard */}
      <div className="drawer-content flex flex-col p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4 lg:hidden border-b border-gray-100 pb-3">
          <span className="font-bold text-gray-800 uppercase tracking-wide text-sm">
            {isAdmin ? "Admin Panel" : "Organizer Panel"}
          </span>
          <label
            htmlFor="dashboard-drawer"
            className="btn btn-sm btn-primary drawer-button gap-2"
          >
            <Menu size={16} /> Menu
          </label>
        </div>

        <div className="w-full">{children}</div>
      </div>

      {/* Sidebar Navigasi */}
      <div className="drawer-side z-20">
        <label
          htmlFor="dashboard-drawer"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <aside className="w-60 min-h-full bg-gray-50 border-r border-gray-100 p-4 flex flex-col justify-between">
          <div>
            <div className="px-3 py-2 mb-4 border-b border-gray-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Dashboard
              </p>
              <p className="text-sm font-bold text-gray-800 capitalize mt-0.5">
                {user.name} ({user.role})
              </p>
            </div>

            <ul className="menu p-0 gap-1.5 text-gray-700">
              {isAdmin && (
                <li>
                  <Link
                    href="/dashboard/user"
                    className="flex items-center gap-3 font-medium rounded-xl px-3 py-2.5 hover:bg-primary/10 hover:text-primary"
                  >
                    <UserCog size={18} />
                    <span>User Control</span>
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href="/dashboard/package"
                  className="flex items-center gap-3 font-medium rounded-xl px-3 py-2.5 hover:bg-primary/10 hover:text-primary"
                >
                  <Boxes size={18} />
                  <span>Package Control</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/order"
                  className="flex items-center gap-3 font-medium rounded-xl px-3 py-2.5 hover:bg-primary/10 hover:text-primary"
                >
                  <SendToBack size={18} />
                  <span>Order List</span>
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
