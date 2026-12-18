"use client";

import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";
import Link from "next/link";
import React from "react";

type TProps = { user: { name?: string | null; email?: string | null; role?: string } };

// Ditampilkan di /login dan /register bila pengguna sudah punya sesi aktif.
// Sebelumnya pengguna dialihkan diam-diam ke /dashboard, sehingga sulit berganti akun.
export default function AlreadySignedIn({ user }: Readonly<TProps>) {
  const hasDashboard = user.role === "admin" || user.role === "organizer";
  return (
    <div className="space-y-4">
      <p role="status" className="rounded-2xl bg-steel/15 px-4 py-3 text-sm text-ink">
        Anda sudah masuk sebagai <b>{user.name || user.email}</b>
        {user.email && user.name ? <> ({user.email})</> : null}.
      </p>
      <div className="flex flex-col gap-2">
        <Button asChild variant="default" size="lg"><Link href="/">Ke Beranda</Link></Button>
        {hasDashboard && <Button asChild variant="gold" size="lg"><Link href="/dashboard">Buka Dashboard</Link></Button>}
        <Button variant="outline" size="lg" onClick={() => signOut({ callbackUrl: "/login" })}>
          Keluar &amp; ganti akun
        </Button>
      </div>
    </div>
  );
}
