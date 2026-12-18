import DashboardShell from "@/components/module/dashboard/shared/DashboardShell";
import StaleSession from "@/components/module/dashboard/shared/StaleSession";
import { getActor } from "@/lib/access";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import React from "react";

export default async function DashboardLayout({ children }: Readonly<React.PropsWithChildren>) {
  const session = await auth();
  const user = session?.user as IUserSession | undefined;

  // Dashboard hanya untuk admin dan organizer
  if (!user) redirect("/login?callbackUrl=/dashboard");
  if (user.role !== "admin" && user.role !== "organizer") redirect("/");

  // Cocokkan sesi dengan database: akun hilang/diblokir (mis. setelah seed ulang) atau role berubah
  // → tampilkan penjelasan, bukan dashboard yang diam-diam kosong.
  const actor = await getActor();
  if (!actor) return <StaleSession reason="akun" />;
  if (actor.role !== user.role) return <StaleSession reason="role" />;

  return (
    <DashboardShell role={user.role} name={user.name ?? ""}>
      {children}
    </DashboardShell>
  );
}
