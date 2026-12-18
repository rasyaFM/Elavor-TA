"use client";

import { Button } from "@/components/ui/button";
import FormField from "@/components/ui/form-field";
import Modal from "@/components/ui/modal";
import { Textarea } from "@/components/ui/select";
import React, { useEffect, useState } from "react";

type TProps = {
  open: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  /** tampilkan kolom alasan (wajib diisi) — dipakai untuk sanksi */
  reasonLabel?: string;
  /** kotak centang opsional, mis. "sekaligus masukkan ke blacklist" */
  checkboxLabel?: string;
  onClose: () => void;
  onConfirm: (input: { reason: string; checked: boolean }) => Promise<string | void>;
};

// Dialog konfirmasi untuk tindakan berisiko. onConfirm mengembalikan pesan error (string) bila gagal.
export default function ConfirmDialog({ open, title, description, confirmLabel, destructive, reasonLabel, checkboxLabel, onClose, onConfirm }: Readonly<TProps>) {
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setReason("");
      setChecked(false);
      setError("");
      setBusy(false);
    }
  }, [open]);

  const needReason = !!reasonLabel && (!checkboxLabel || checked);

  const submit = async () => {
    if (needReason && reason.trim().length < 3) return setError("Alasan wajib diisi (minimal 3 karakter).");
    setBusy(true);
    setError("");
    const message = await onConfirm({ reason: reason.trim(), checked });
    setBusy(false);
    if (message) setError(message);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>Batal</Button>
          <Button variant={destructive ? "destructive" : "default"} onClick={submit} disabled={busy}>
            {busy ? "Memproses..." : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm text-ink/80">
        <div>{description}</div>
        {checkboxLabel && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-canvas p-3">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-5 w-5 accent-ink" />
            <span>{checkboxLabel}</span>
          </label>
        )}
        {reasonLabel && (!checkboxLabel || checked) && (
          <FormField label={reasonLabel} htmlFor="confirm-reason">
            <Textarea id="confirm-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
          </FormField>
        )}
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
      </div>
    </Modal>
  );
}
