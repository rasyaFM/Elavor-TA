import AssetImage from "@/components/ui/asset-image";
import Image from "next/image";
import Link from "next/link";
import React from "react";

type TProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
};

// Kerangka halaman login/register: panel merek di layar lebar, kartu form di semua ukuran.
export default function AuthShell({ eyebrow, title, description, children, footer }: Readonly<TProps>) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-4xl bg-white shadow-lift lg:grid-cols-2">
      <aside className="relative isolate hidden overflow-hidden bg-ink p-10 text-canvas lg:flex lg:flex-col lg:justify-between">
        <AssetImage
          // ASSET: gambar panel samping login/register — suasana acara (gelap), rasio potret 4:5, min 900×1100px → /public/auth/side.jpg
          src={undefined}
          alt=""
          label="Panel login 900×1100"
          className="absolute inset-0 -z-20 opacity-50"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-steel-deep/40" />
        <Link href="/" className="flex items-center gap-2" aria-label="Elavor — Beranda">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas">
            <Image src="/elavor.png" alt="" width={26} height={26} />
          </span>
          <span className="font-display text-xl font-medium">Elavor</span>
        </Link>
        <div>
          <p className="font-display text-4xl font-light leading-tight">
            Acara Impian,
            <br />
            <span className="font-medium">Tertata Sempurna.</span>
          </p>
          <p className="mt-4 max-w-xs text-sm text-canvas/75">
            Akun terdaftar membuat setiap transaksi dapat dipertanggungjawabkan oleh pemesan maupun penyedia jasa.
          </p>
        </div>
      </aside>

      <section className="p-6 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-steel-deep">{eyebrow}</p>
        <h1 className="mt-2 font-display text-3xl font-light sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-ink/60">{description}</p>
        <div className="mt-7">{children}</div>
        <div className="mt-6 text-center text-sm text-ink/70">{footer}</div>
      </section>
    </div>
  );
}
