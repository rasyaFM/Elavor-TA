import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  const user = session?.user as IUserSession | undefined;

  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (user.role === "admin") {
    redirect("/dashboard/user");
  }

  if (user.role === "organizer") {
    redirect("/dashboard/package");
  }

  redirect("/");
}
