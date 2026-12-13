import { auth } from "@/auth";
import HeaderShell from "./layout/header-shell";
import UserButton from "./user-button";

// Server component: ambil session, lalu serahkan tampilan ke HeaderShell (client)
export default async function Header() {
  const session = await auth();
  return (
    <HeaderShell
      role={session?.user ? (session.user as IUserSession).role ?? null : null}
      userSlot={<UserButton />}
    />
  );
}
