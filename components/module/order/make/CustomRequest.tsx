import FormField from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { rupiah } from "@/lib/utils";
import { Plus, X } from "lucide-react";
import React, { useState } from "react";
import type { TRequestItem } from "./types";

type TProps = {
  items: TRequestItem[];
  onAdd: (name: string, price: number) => void;
  onRemove: (id: number) => void;
};

// Permintaan item khusus dari klien (nama + harga yang diajukan)
export default function CustomRequest({ items, onAdd, onRemove }: Readonly<TProps>) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  const add = () => {
    const value = Number(price);
    if (!name.trim()) return setError("Nama item wajib diisi.");
    if (!value || value <= 0) return setError("Harga harus lebih dari 0.");
    setError("");
    onAdd(name.trim(), value);
    setName("");
    setPrice("");
  };

  // Enter di sini menambah item, bukan mengirim seluruh form
  const onEnter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      add();
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end">
        <FormField label="Nama item" htmlFor="req-name">
          <Input id="req-name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={onEnter} placeholder="Mis. Ice sculpture" />
        </FormField>
        <FormField label="Harga (Rp)" htmlFor="req-price">
          <Input
            id="req-price"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
            onKeyDown={onEnter}
            placeholder="500000"
          />
        </FormField>
        <Button type="button" variant="outline" onClick={add} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden /> Tambah
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-canvas px-4 py-3 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
              <span className="shrink-0 font-semibold">+ {rupiah(String(item.price))}</span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Hapus ${item.name}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-mist"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
