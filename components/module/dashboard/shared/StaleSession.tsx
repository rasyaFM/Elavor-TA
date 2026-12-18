"use client";

import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import React from "react";

// Ditampilkan bila sesi login tidak lagi cocok dengan data di database.
export default function StaleSession({ reason }: Readonly<{ reason: "akun" | "role" }>) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-4xl bg-white p-8 text-center shadow-soft sm:p-10">
      <h1 className="font-display text-2xl font-medium">Sesi Anda perlu diperbarui</h1>
      <p className="mt-3 text-sm text-ink/70">
        {reason === "akun"
          ? "Akun pada sesi login ini tidak ditemukan di database atau sedang diblokir. Ini biasanya terjadi setelah database di-seed ulang, akun dihapus, atau diblokir admin."
          : "Role akun Anda di database berbeda dengan role di sesi login (misalnya baru disetujui menjadi organizer)."}
      </p>
      <p className="mt-2 text-sm text-ink/70">Silakan keluar lalu masuk kembali agar data dashboard dapat dimuat.</p>
      <Button className="mt-6" variant="gold" size="lg" onClick={() => signOut({ callbackUrl: "/login" })}>
        Keluar &amp; masuk kembali
      </Button>
    </div>
  );
}
