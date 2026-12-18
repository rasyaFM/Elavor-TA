"use client";

import { Button } from "@/components/ui/button";
import { SUPPORT_EMAIL, buildSupportMailto } from "@/lib/contact";
import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { FormEvent, useState } from "react";
import AlreadySignedIn from "./AlreadySignedIn";
import AuthShell from "./AuthShell";
import GoogleButton from "./GoogleButton";
import PasswordInput from "./PasswordInput";

// Pemberitahuan akun diblokir, lengkap dengan kontak admin (email diatur di NEXT_PUBLIC_SUPPORT_EMAIL).
function BlockedNotice({ accountEmail }: { accountEmail: string }) {
  const who = accountEmail.trim();
  return (
    <p role="alert" className="mb-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
      Akun ini telah diblokir oleh admin. Jika Anda merasa ini keliru, hubungi admin Elavor
      {SUPPORT_EMAIL ? (
        <>
          {" "}di{" "}
          <a
            href={buildSupportMailto(
              SUPPORT_EMAIL,
              `Banding akun diblokir${who ? ` — ${who}` : ""}`,
              `Halo admin Elavor,\n\nAkun saya${who ? ` dengan email ${who}` : ""} diblokir. Mohon ditinjau kembali.\n\nPenjelasan saya:\n\nTerima kasih.`
            )}
            className="font-semibold underline underline-offset-2"
          >
            {SUPPORT_EMAIL}
          </a>
        </>
      ) : null}
      .
    </p>
  );
}

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(searchParams.get("error") === "account_blocked");
  const justRegistered = searchParams.get("registered") === "true";

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    if (!email.trim() || !password) return setError("Email dan password wajib diisi.");
    setBusy(true);
    setError("");
    setBlocked(false);
    try {
      const res: any = await signIn("credentials", { email, password, callbackUrl, redirect: false });
      if (res?.code === "account_blocked") setBlocked(true);
      else if (res?.error) setError("Email atau password salah. Silakan periksa kembali.");
      else {
        setRedirecting(true); // cegah kilasan kartu "sudah masuk" sebelum berpindah halaman
        window.location.replace(callbackUrl);
      }
    } catch {
      setError("Terjadi kesalahan saat login. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  if (status === "authenticated" && !redirecting) {
    return (
      <AuthShell
        eyebrow="Selamat datang kembali"
        title="Anda Sudah Masuk"
        description="Sesi akun Anda masih aktif di perangkat ini."
        footer={null}
      >
        <AlreadySignedIn user={session?.user ?? {}} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Selamat datang kembali"
      title="Masuk"
      description="Masuk ke akun Elavor Anda untuk memesan atau mengelola layanan."
      footer={<>Belum punya akun? <Link href="/register" className="font-semibold text-ink underline-offset-4 hover:underline">Daftar sekarang</Link></>}
    >
      {justRegistered && !error && !blocked && (
        <p role="status" className="mb-4 rounded-2xl bg-success/15 px-4 py-3 text-sm font-medium text-success">Registrasi berhasil! Silakan masuk dengan akun Anda.</p>
      )}
      {blocked && <BlockedNotice accountEmail={email} />}
      {error && <p role="alert" className="mb-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{error}</p>}

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormField label="Email" htmlFor="login-email">
          <Input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
        </FormField>
        <FormField label="Password" htmlFor="login-password">
          <PasswordInput id="login-password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
        </FormField>
        <Button type="submit" variant="default" size="lg" className="w-full" disabled={busy}>{busy ? "Memproses..." : "Masuk"}</Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-ink/50"><span className="h-px flex-1 bg-mist" />atau<span className="h-px flex-1 bg-mist" /></div>
      <GoogleButton callbackUrl={callbackUrl} label="Masuk dengan Google" />
    </AuthShell>
  );
}
