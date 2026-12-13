import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type TProps = {
  /** Path aset, mis. "/home/hero-bg.jpg" (file di folder /public). Kosong = tampil placeholder. */
  src?: string;
  alt: string;
  /** Label yang tampil di placeholder: sebutkan fungsi + ukuran aset. */
  label: string;
  /** Wajib mengatur ukuran/rasio, mis. "aspect-[4/3]" atau "absolute inset-0". */
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Pembungkus gambar untuk semua aset visual halaman.
 * Cari semua titik aset dengan: grep -rn "ASSET:" app components
 * Selama `src` kosong, komponen ini menampilkan kotak placeholder
 * sehingga layout tetap bisa dicek tanpa aset asli.
 */
export default function AssetImage({
  src,
  alt,
  label,
  className,
  imgClassName,
  sizes = "100vw",
  priority,
}: Readonly<TProps>) {
  return (
    <div className={cn("relative overflow-hidden bg-mist", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imgClassName)}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[repeating-linear-gradient(135deg,#e2e8f0,#e2e8f0_12px,#d6deea_12px,#d6deea_24px)] p-2 text-center text-[11px] leading-tight text-steel-deep"
        >
          <ImageIcon className="h-5 w-5 shrink-0" aria-hidden />
          <span className="font-mono font-semibold">ASSET</span>
          <span className="line-clamp-3 max-w-[16ch] sm:max-w-[28ch]">{label}</span>
        </div>
      )}
    </div>
  );
}
