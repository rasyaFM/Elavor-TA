"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { DropdownMenuItem } from "./ui/dropdown-menu";

// Tombol "Keluar" di menu akun. Memakai signOut sisi-klien (POST /api/auth/signout) yang pasti
// menghapus cookie sesi, lalu memuat ulang halaman utama sehingga header ikut diperbarui.
export default function SignOutMenuItem() {
  return (
    <DropdownMenuItem
      className="cursor-pointer gap-2 rounded-xl px-2 py-2 text-danger focus:text-danger"
      onSelect={(e) => {
        e.preventDefault();
        signOut({ callbackUrl: "/" });
      }}
    >
      <LogOut className="h-4 w-4" aria-hidden /> Keluar
    </DropdownMenuItem>
  );
}
