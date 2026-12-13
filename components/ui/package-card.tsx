import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AssetImage from "./asset-image";
import { rupiah } from "@/lib/utils";
import { categoryName, type TPackage } from "@/lib/hooks/use-packages";

type TProps = { data: TPackage };

// Kartu paket tunggal — dipakai di beranda & katalog (/package)
export default function PackageCard({ data }: Readonly<TProps>) {
  const category = categoryName(data);

  return (
    <Link
      href={`/package/${data._id}`}
      className="group flex h-full flex-col rounded-3xl bg-white p-3 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative">
        <AssetImage
          // ASSET: foto paket — otomatis dari data paket (/public/uploads/<nama-file>); jika kosong dipakai /no-image.png
          src={data.image ? `/uploads/${data.image}` : "/no-image.png"}
          alt={`Paket ${data.name}`}
          label="Foto paket"
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          className="aspect-[4/3] rounded-2xl"
          imgClassName="transition duration-500 group-hover:scale-105"
        />
        {category && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-ink">
            {category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
        <h3 className="line-clamp-1 font-display text-lg font-medium text-ink">{data.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink/70">{data.description}</p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xs text-ink/60">Mulai dari</p>
            <p className="font-display text-lg font-semibold text-ink">
              {typeof data.price === "number" ? rupiah(String(data.price)) : "—"}
            </p>
          </div>
          <span
            aria-hidden
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-canvas transition group-hover:bg-gold group-hover:text-ink"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
