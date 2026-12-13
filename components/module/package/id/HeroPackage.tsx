"use client";

import AssetImage from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import { rupiah } from "@/lib/utils";
import { ArrowLeft, CheckCircle2, User } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useEffect, useState } from "react";

type TProps = {
  data: any;
};

// Catatan: /api/user/[id] hanya boleh diakses admin/pemilik akun (lihat backend),
// jadi nama organizer hanya tampil bila request berhasil; jika gagal baris organizer disembunyikan.
const getUser = async (id: string) => {
  try {
    const res = await fetch("/api/user/" + id);
    if (!res.ok) return null;
    const data = await res.json();
    return data.user ?? null;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default function HeroPackage({ data }: Readonly<TProps>) {
  const { image, name, description, userId, customItem = [], _id, price, category } = data;
  const categoryLabel = typeof category === "string" ? category : category?.name;

  const [organizer, setOrganizer] = useState<any>(null);
  const { data: session } = useSession();
  const user: IUserSession = session?.user ?? {};

  useEffect(() => {
    if (userId) getUser(userId).then(setOrganizer);
  }, [userId]);

  const ButtonOrder = () => {
    if (user.role === "klien") {
      return (
        <Button asChild variant="gold" size="lg" className="w-full sm:w-auto">
          <Link href={"/make-order/" + _id}>Pesan Sekarang</Link>
        </Button>
      );
    }
    if (user.role === "admin" || user.role === "organizer") {
      return (
        <Button asChild variant="default" size="lg" className="w-full sm:w-auto">
          <Link href="/dashboard/package">Edit Paket</Link>
        </Button>
      );
    }
    return (
      <Button asChild variant="gold" size="lg" className="w-full sm:w-auto">
        <Link href="/login">Masuk untuk Memesan</Link>
      </Button>
    );
  };

  return (
    <article className="space-y-5">
      <Link
        href="/package"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink/70 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke katalog
      </Link>

      <div className="grid gap-5 lg:grid-cols-2 lg:gap-8">
        <AssetImage
          // ASSET: foto utama paket — otomatis dari data paket (/public/uploads/<nama-file>); fallback /no-image.png
          src={image ? `/uploads/${image}` : "/no-image.png"}
          alt={`Foto paket ${name}`}
          label="Foto paket"
          sizes="(min-width:1024px) 50vw, 100vw"
          priority
          className="aspect-[4/3] rounded-4xl shadow-soft lg:aspect-auto lg:min-h-[480px]"
        />

        <div className="flex flex-col rounded-4xl bg-white p-6 shadow-soft sm:p-8">
          {categoryLabel && (
            <span className="w-fit rounded-full bg-gold px-3 py-1 text-xs font-semibold text-ink">
              {categoryLabel}
            </span>
          )}
          <h1 className="mt-4 font-display text-3xl font-light leading-tight sm:text-4xl">{name}</h1>

          {organizer?.name && (
            <p className="mt-3 flex items-center gap-2 text-sm text-ink/70">
              <User className="h-4 w-4" aria-hidden /> Organizer:{" "}
              <span className="font-medium text-ink">{organizer.name}</span>
            </p>
          )}

          <div className="mt-6">
            <p className="text-xs text-ink/60">Harga paket mulai dari</p>
            <p className="font-display text-3xl font-semibold">
              {typeof price === "number" ? rupiah(String(price)) : "—"}
            </p>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-ink/80 sm:text-base">{description}</p>

          <section aria-labelledby="addons-title" className="mt-6">
            <h2 id="addons-title" className="text-xs font-semibold uppercase tracking-[0.2em] text-steel-deep">
              Add-ons tersedia
            </h2>
            {customItem.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {customItem.map((item: any) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-canvas px-4 py-3 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                      {item.name}
                    </span>
                    {item.price !== undefined && (
                      <span className="shrink-0 font-medium">+ {rupiah(String(item.price))}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink/60">Paket ini belum memiliki add-ons.</p>
            )}
            <p className="mt-3 text-xs text-ink/60">
              Anda juga dapat mengajukan permintaan tambahan saat memesan.
            </p>
          </section>

          <div className="mt-8 pt-2 lg:mt-auto">
            <ButtonOrder />
          </div>
        </div>
      </div>
    </article>
  );
}
