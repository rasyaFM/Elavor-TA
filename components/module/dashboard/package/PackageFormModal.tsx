"use client";

import AssetImage from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Select, Textarea } from "@/components/ui/select";
import { Plus, Trash2, Upload } from "lucide-react";
import React, { useEffect, useState } from "react";
import { sendJson } from "../shared/useApi";

type TAddon = { name: string; price: string };

type TProps = {
  open: boolean;
  onClose: () => void;
  onSaved: (message: string) => void;
  /** pemilik paket saat membuat baru (id organizer yang login) */
  ownerId: string;
  /** diisi saat mengedit */
  pkg?: any;
};

const MAX_IMAGE = 5 * 1024 * 1024;

// Form tambah/ubah produk. Mengunggah foto ke /api/upload lalu menyimpan paket lewat /api/package.
export default function PackageFormModal({ open, onClose, onSaved, ownerId, pkg }: Readonly<TProps>) {
  const editing = !!pkg;
  const [categories, setCategories] = useState<ICategoryModel[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [desc, setDesc] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [addons, setAddons] = useState<TAddon[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/category").then((r) => r.json()).then((d) => setCategories(d.category ?? [])).catch(() => {});
  }, []);

  // Isi ulang form setiap kali modal dibuka
  useEffect(() => {
    if (!open) return;
    setName(pkg?.name ?? "");
    setPrice(pkg?.price ? String(pkg.price) : "");
    setDesc(pkg?.description ?? "");
    setCategoryId(pkg?.category?.id ? String(pkg.category.id) : "");
    setAddons((pkg?.customItem ?? []).map((a: any) => ({ name: a.name, price: String(a.price) })));
    setFile(null);
    setPreview(pkg?.image ? `/uploads/${pkg.image}` : "");
    setError("");
    setBusy(false);
  }, [open, pkg]);

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setError("Foto harus berformat JPG, PNG, atau WEBP.");
    if (f.size > MAX_IMAGE) return setError("Ukuran foto maksimal 5 MB.");
    setError("");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const updateAddon = (i: number, patch: Partial<TAddon>) =>
    setAddons((prev) => prev.map((a, idx) => (idx === i ? { ...a, ...patch } : a)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !desc.trim()) return setError("Nama dan deskripsi wajib diisi.");
    if (!Number(price) || Number(price) <= 0) return setError("Harga harus lebih dari 0.");
    const category = categories.find((c) => String(c.id) === categoryId);
    if (!category) return setError("Pilih kategori.");
    if (!editing && !file) return setError("Foto produk wajib diunggah.");
    const cleanAddons = addons.filter((a) => a.name.trim() || a.price);
    if (cleanAddons.some((a) => !a.name.trim() || !(Number(a.price) > 0))) return setError("Setiap add-on harus punya nama dan harga lebih dari 0.");

    setBusy(true);
    setError("");

    let image = pkg?.image as string | undefined;
    if (file) {
      const form = new FormData();
      form.set("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setBusy(false);
        return setError(json?.message || "Gagal mengunggah foto.");
      }
      image = json.filename;
    }

    const body = {
      ...(editing ? { _id: pkg._id } : { userId: ownerId }),
      name: name.trim(),
      price: Number(price),
      category,
      desc: desc.trim(),
      cusItem: cleanAddons.map((a) => ({ name: a.name.trim(), price: Number(a.price) })),
      image,
    };
    const { error: err } = await sendJson("/api/package", editing ? "PUT" : "POST", body);
    setBusy(false);
    if (err) return setError(err);
    onSaved(editing ? "Produk diperbarui." : "Produk ditambahkan.");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Ubah Produk" : "Tambah Produk"}
      className="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>Batal</Button>
          <Button type="submit" form="package-form" disabled={busy}>{busy ? "Menyimpan..." : "Simpan"}</Button>
        </>
      }
    >
      <form id="package-form" onSubmit={submit} noValidate className="space-y-5">
        <div>
          <p className="mb-1.5 text-sm font-medium">Foto produk</p>
          <div className="flex items-center gap-4">
            <AssetImage
              // ASSET: pratinjau foto produk — otomatis dari file yang dipilih / foto paket yang ada (/public/uploads)
              src={preview || undefined}
              alt="Pratinjau foto produk"
              label="Belum ada foto"
              className="h-24 w-32 shrink-0 rounded-2xl"
              sizes="128px"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/25 px-4 py-2.5 text-sm font-semibold hover:bg-ink hover:text-canvas">
              <Upload className="h-4 w-4" aria-hidden /> Pilih foto
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
            </label>
          </div>
        </div>

        <FormField label="Nama paket" htmlFor="pkg-name">
          <Input id="pkg-name" value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Kategori" htmlFor="pkg-cat">
            <Select id="pkg-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Pilih kategori</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Harga (Rp)" htmlFor="pkg-price">
            <Input id="pkg-price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} />
          </FormField>
        </div>
        <FormField label="Deskripsi" htmlFor="pkg-desc">
          <Textarea id="pkg-desc" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </FormField>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">Add-ons (opsional)</legend>
          <div className="space-y-2">
            {addons.map((a, i) => (
              <div key={i} className="grid grid-cols-[1fr_120px_auto] items-center gap-2 sm:grid-cols-[1fr_160px_auto]">
                <Input aria-label={`Nama add-on ${i + 1}`} placeholder="Nama add-on" value={a.name} onChange={(e) => updateAddon(i, { name: e.target.value })} />
                <Input aria-label={`Harga add-on ${i + 1}`} inputMode="numeric" placeholder="Harga" value={a.price} onChange={(e) => updateAddon(i, { price: e.target.value.replace(/\D/g, "") })} />
                <button type="button" aria-label={`Hapus add-on ${i + 1}`} onClick={() => setAddons((p) => p.filter((_, idx) => idx !== i))} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-mist">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setAddons((p) => [...p, { name: "", price: "" }])}>
            <Plus className="h-4 w-4" aria-hidden /> Tambah add-on
          </Button>
        </fieldset>

        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      </form>
    </Modal>
  );
}
