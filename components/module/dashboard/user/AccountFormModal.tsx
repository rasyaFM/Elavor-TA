"use client";

import { Button } from "@/components/ui/button";
import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { isValidPhone } from "@/lib/identity";
import React, { useEffect, useState } from "react";
import { sendJson } from "../shared/useApi";

type TProps = {
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  /** diisi saat mengedit; kosong = tambah klien baru */
  account?: any;
};

// Admin: tambah klien baru atau ubah akun (termasuk role). Pendaftaran lewat /api/register.
export default function AccountFormModal({ open, onClose, onSaved, account }: Readonly<TProps>) {
  const editing = !!account;
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", password: "", role: "klien" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setF({
      name: account?.name ?? "",
      email: account?.email ?? "",
      phone: account?.phone ?? "",
      address: account?.address ?? "",
      password: "",
      role: account?.role ?? "klien",
    });
    setError("");
    setBusy(false);
  }, [open, account]);

  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !f.email.trim()) return setError("Nama dan email wajib diisi.");
    if (!isValidPhone(f.phone) && (!editing || f.phone.trim())) return setError("Nomor telepon tidak valid.");
    if (!editing && f.password.length < 6) return setError("Password minimal 6 karakter.");
    if (editing && f.password && f.password.length < 6) return setError("Password baru minimal 6 karakter.");

    setBusy(true);
    const { error: err } = editing
      ? await sendJson("/api/register", "PUT", {
          _id: account._id,
          name: f.name,
          email: f.email,
          phone: f.phone,
          address: f.address,
          role: f.role,
          password: f.password || undefined,
        })
      : await sendJson("/api/register", "POST", { name: f.name, email: f.email, phone: f.phone, password: f.password });
    setBusy(false);
    if (err) return setError(err);
    onSaved(editing ? "Akun diperbarui." : "Klien ditambahkan.");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Ubah Akun" : "Tambah Klien"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>Batal</Button>
          <Button type="submit" form="account-form" disabled={busy}>{busy ? "Menyimpan..." : "Simpan"}</Button>
        </>
      }
    >
      <form id="account-form" onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Nama lengkap" htmlFor="acc-name"><Input id="acc-name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="off" /></FormField>
        <FormField label="Email" htmlFor="acc-email"><Input id="acc-email" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="off" /></FormField>
        <FormField label="Nomor telepon" htmlFor="acc-phone" hint="Dipakai untuk penegakan blacklist."><Input id="acc-phone" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></FormField>
        {editing && (
          <>
            <FormField label="Alamat" htmlFor="acc-address"><Input id="acc-address" value={f.address} onChange={(e) => set("address", e.target.value)} /></FormField>
            <FormField label="Role" htmlFor="acc-role" hint="Mengubah role memberi akses berbeda. Admin tidak dapat mengubah role akunnya sendiri.">
              <Select id="acc-role" value={f.role} onChange={(e) => set("role", e.target.value)}>
                <option value="klien">Klien</option>
                <option value="organizer">Organizer</option>
                <option value="admin">Admin</option>
              </Select>
            </FormField>
          </>
        )}
        <FormField label={editing ? "Password baru" : "Password"} htmlFor="acc-pass" hint={editing ? "Kosongkan jika tidak diubah." : "Minimal 6 karakter."}>
          <Input id="acc-pass" type="password" autoComplete="new-password" value={f.password} onChange={(e) => set("password", e.target.value)} />
        </FormField>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      </form>
    </Modal>
  );
}
