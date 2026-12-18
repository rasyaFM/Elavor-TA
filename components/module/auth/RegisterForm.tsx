"use client";

import { Button } from "@/components/ui/button";
import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { isValidPhone } from "@/lib/identity";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FormEvent, useState } from "react";
import AlreadySignedIn from "./AlreadySignedIn";
import AuthShell from "./AuthShell";
import GoogleButton from "./GoogleButton";
import PasswordInput from "./PasswordInput";

type TErrors = Partial<Record<"name" | "email" | "phone" | "password", string>>;

export default function RegisterForm() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<TErrors>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof f, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const validate = (): TErrors => {
    const e: TErrors = {};
    if (!f.name.trim()) e.name = "Nama wajib diisi.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Format email tidak valid.";
    if (!isValidPhone(f.phone)) e.phone = "Nomor telepon tidak valid (mis. 08123456789).";
    if (f.password.length < 6) e.password = "Password minimal 6 karakter.";
    return e;
  };

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    setServerError("");
    const first = (["name", "email", "phone", "password"] as const).find((k) => found[k]);
    if (first) return document.getElementById(`reg-${first}`)?.focus();

    setBusy(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const json = await res.json().catch(() => null);
      if (res.ok) router.push("/login?registered=true");
      else setServerError(json?.message || "Gagal membuat akun. Silakan coba lagi.");
    } catch {
      setServerError("Terjadi kesalahan jaringan. Periksa koneksi Anda.");
    } finally {
      setBusy(false);
    }
  }

  const field = (k: keyof typeof f, label: string, input: React.ReactNode, hint?: string) => (
    <FormField label={label} htmlFor={`reg-${k}`} error={errors[k as keyof TErrors]} hint={hint}>{input}</FormField>
  );
  const common = (k: keyof typeof f) => ({
    id: `reg-${k}`,
    value: f[k],
    disabled: busy,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(k, e.target.value),
    "aria-invalid": !!errors[k as keyof TErrors],
    "aria-describedby": errors[k as keyof TErrors] ? `reg-${k}-error` : undefined,
  });

  if (status === "authenticated") {
    return (
      <AuthShell
        eyebrow="Bergabung dengan Elavor"
        title="Anda Sudah Masuk"
        description="Keluar terlebih dahulu bila ingin membuat akun baru."
        footer={null}
      >
        <AlreadySignedIn user={session?.user ?? {}} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Bergabung dengan Elavor"
      title="Buat Akun"
      description="Satu akun untuk memesan, atau mengajukan diri menjadi Event Organizer."
      footer={<>Sudah punya akun? <Link href="/login" className="font-semibold text-ink underline-offset-4 hover:underline">Masuk</Link></>}
    >
      {serverError && <p role="alert" className="mb-4 rounded-2xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{serverError}</p>}
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {field("name", "Nama lengkap", <Input {...common("name")} autoComplete="name" />)}
        {field("email", "Email", <Input {...common("email")} type="email" autoComplete="email" />)}
        {field("phone", "Nomor telepon", <Input {...common("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="08123456789" />, "Wajib diisi demi keamanan transaksi.")}
        {field("password", "Password", <PasswordInput {...common("password")} autoComplete="new-password" />, "Minimal 6 karakter.")}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Memproses..." : "Daftar"}</Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-ink/50"><span className="h-px flex-1 bg-mist" />atau<span className="h-px flex-1 bg-mist" /></div>
      <GoogleButton callbackUrl="/" label="Daftar dengan Google" />
    </AuthShell>
  );
}
