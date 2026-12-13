import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AssetImage from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";
import HeroFeaturedCard from "./HeroFeaturedCard";

export default function HomeHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden rounded-4xl bg-ink text-canvas"
    >
      <AssetImage
        // ASSET: latar hero — foto/ilustrasi suasana acara (gelap/dramatis), rasio 16:9, min 1920×1080px → /public/home/hero-bg.jpg
        src={undefined}
        alt=""
        label="Latar hero 1920×1080"
        className="absolute inset-0 -z-20 opacity-50"
        priority
      />
      {/* Overlay agar teks selalu terbaca di atas gambar apa pun */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-steel-deep/30" />

      <div className="flex min-h-[540px] flex-col justify-end gap-8 p-6 sm:min-h-[600px] sm:p-10 lg:min-h-[640px] lg:flex-row lg:items-end lg:justify-between lg:p-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            Marketplace Event Organizer
          </p>
          <h1
            id="hero-title"
            className="mt-4 font-display text-5xl font-light leading-[1.05] sm:text-6xl lg:text-7xl"
          >
            Acara Impian,
            <br />
            <span className="font-medium">Tertata Sempurna.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-canvas/75 sm:text-base">
            Temukan paket Event Organizer terverifikasi, kustomisasi dengan add-ons
            sesuai kebutuhan, dan bayar bertahap dengan aman.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/package">
                Jelajahi Paket <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline-light" size="lg">
              <Link href="/#kenapa-elavor">Kenapa Elavor</Link>
            </Button>
          </div>
        </div>

        <HeroFeaturedCard />
      </div>
    </section>
  );
}
