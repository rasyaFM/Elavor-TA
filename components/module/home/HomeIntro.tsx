import Link from "next/link";
import AssetImage from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";

// Chip gambar kecil di tengah kalimat (gaya template)
function Chip({ label }: { label: string }) {
  return (
    <AssetImage
      // ASSET: chip gambar kecil di tengah kalimat — 160×90px (rasio 16:9), boleh foto detail dekorasi/panggung
      src={undefined}
      alt=""
      label={label}
      sizes="96px"
      className="mx-1 inline-block h-8 w-14 rounded-full align-middle sm:h-10 sm:w-20 lg:h-12 lg:w-24"
    />
  );
}

export default function HomeIntro() {
  return (
    <section aria-label="Tentang Elavor" className="mx-auto max-w-4xl px-2 text-center">
      <div className="font-display text-2xl font-light leading-snug text-ink sm:text-3xl lg:text-4xl lg:leading-snug">
        Kami hadir untuk <Chip label="Chip 1 160×90" />{" "}
        <span className="text-ink/45">
          menyatukan klien dan Event Organizer terbaik, <Chip label="Chip 2 160×90" />{" "}
          dengan paket yang fleksibel, harga transparan,
        </span>{" "}
        <Chip label="Chip 3 160×90" />{" "}
        <span className="text-ink/45">dan pembayaran bertahap yang aman.</span>
      </div>
      <div className="mt-8">
        <Button asChild variant="outline">
          <Link href="/#kenapa-elavor">Baca Selengkapnya</Link>
        </Button>
      </div>
    </section>
  );
}
