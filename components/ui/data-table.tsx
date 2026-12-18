import { cn } from "@/lib/utils";
import React from "react";

export type TDataColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** kolom utama: menjadi judul kartu di HP */
  primary?: boolean;
  className?: string;
};

type TProps<T> = {
  columns: TDataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  actions?: (row: T) => React.ReactNode;
  loading?: boolean;
  /** pesan error dari API: ditampilkan menggantikan tampilan "data kosong" */
  error?: string;
  emptyText?: string;
};

// Tabel responsif: tabel biasa di layar ≥ md, daftar kartu di HP (tanpa scroll horizontal).
export default function DataTable<T>({ columns, rows, rowKey, actions, loading, error, emptyText = "Belum ada data." }: Readonly<TProps<T>>) {
  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-2xl bg-mist" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-danger/30 bg-white p-6 text-center shadow-soft">
        <p className="font-medium text-danger">Data tidak dapat dimuat</p>
        <p className="mt-1 text-sm text-ink/70">{error}</p>
      </div>
    );
  }
  if (rows.length === 0) {
    return <p className="rounded-2xl bg-white p-8 text-center text-sm text-ink/60 shadow-soft">{emptyText}</p>;
  }

  const primary = columns.find((c) => c.primary) ?? columns[0];
  const rest = columns.filter((c) => c !== primary);

  return (
    <>
      {/* Desktop / tablet */}
      <div className="hidden overflow-hidden rounded-2xl bg-white shadow-soft md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-ink text-xs uppercase tracking-wider text-canvas/80">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-4 py-3 font-semibold", c.className)}>
                  {c.header}
                </th>
              ))}
              {actions && <th scope="col" className="px-4 py-3 text-right font-semibold">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-mist">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="hover:bg-canvas/60">
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3 align-middle", c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
                {actions && <td className="px-4 py-3 text-right"><div className="flex justify-end gap-1.5">{actions(row)}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* HP */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-2xl bg-white p-4 shadow-soft">
            <div className="font-display text-base font-medium">{primary.cell(row)}</div>
            <dl className="mt-3 space-y-2 text-sm">
              {rest.map((c) => (
                <div key={c.key} className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-ink/60">{c.header}</dt>
                  <dd className="min-w-0 text-right font-medium">{c.cell(row)}</dd>
                </div>
              ))}
            </dl>
            {actions && <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-mist pt-3">{actions(row)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
