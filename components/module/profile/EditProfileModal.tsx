"use client";

import PasswordInput from "@/components/module/auth/PasswordInput";
import { Button } from "@/components/ui/button";
import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { isValidPhone } from "@/lib/identity";
import React, { useEffect, useState } from "react";

type TProps = {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  data?: IUserResponse | null;
};

// Ubah profil sendiri. Role tidak dapat diubah dari sini (hanya admin lewat dashboard).
export default function EditProfileModal({ open, onClose, onSaved, data }: Readonly<TProps>) {
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setF({ name: data?.name ?? "", email: data?.email ?? "", phone: data?.phone ?? "", address: data?.address ?? "", password: "" });
    setError("");
    setBusy(false);
  }, [open, data]);

  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || !f.email.trim()) return setError("Nama dan email wajib diisi.");
    if (f.phone.trim() && !isValidPhone(f.phone)) return setError("Nomor telepon tidak valid.");
    if (f.password && f.password.length < 6) return setError("Password baru minimal 6 karakter.");

    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/register", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: data?._id,
          name: f.name,
          email: f.email,
          phone: f.phone,
          address: f.address,
          password: f.password || undefined,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) return setError(json?.message || "Gagal menyimpan perubahan.");
      onSaved();
      onClose();
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ubah Profil"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>Batal</Button>
          <Button type="submit" form="profile-form" disabled={busy}>{busy ? "Menyimpan..." : "Simpan"}</Button>
        </>
      }
    >
      <form id="profile-form" onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Nama lengkap" htmlFor="pf-name"><Input id="pf-name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" /></FormField>
        <FormField label="Email" htmlFor="pf-email"><Input id="pf-email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" /></FormField>
        <FormField label="Nomor telepon" htmlFor="pf-phone"><Input id="pf-phone" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" /></FormField>
        <FormField label="Alamat" htmlFor="pf-address"><Input id="pf-address" value={f.address} onChange={(e) => set("address", e.target.value)} autoComplete="street-address" /></FormField>
        <FormField label="Password baru" htmlFor="pf-pass" hint="Kosongkan jika tidak ingin mengganti password.">
          <PasswordInput id="pf-pass" autoComplete="new-password" value={f.password} onChange={(e) => set("password", e.target.value)} />
        </FormField>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      </form>
    </Modal>
  );
}
