import Link from "next/link";
import AssetImage from "@/components/ui/asset-image";
import { Button } from "@/components/ui/button";

const promos = [
  {
    eyebrow: "Pernikahan",
    title: "Hari Bahagia, Tanpa Cemas",
    cta: "Lihat Paket",
    // ASSET: foto kartu promo 1 — suasana pernikahan, rasio 4:3, min 1200×900px → /public/home/promo-wedding.jpg
    image: undefined as string | undefined,
    label: "Promo Pernikahan 1200×900",
  },
  {
    eyebrow: "Konser & Musik",
    title: "Panggung yang Tak Terlupakan",
    cta: "Lihat Paket",
    // ASSET: foto kartu promo 2 — suasana konser/festival, rasio 4:3, min 1200×900px → /public/home/promo-concert.jpg
    image: undefined as string | undefined,
    label: "Promo Konser 1200×900",
  },
];

export default function HomeCategoryPromo() {
  return (
    <section aria-label="Kategori unggulan" className="grid gap-4 md:grid-cols-2 md:gap-6">
      {promos.map((promo) => (
        <article
          key={promo.eyebrow}
          className="relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-4xl p-6 text-canvas sm:min-h-[380px] sm:p-8"
        >
          <AssetImage
            src={promo.image}
            alt=""
            label={promo.label}
            sizes="(min-width:768px) 50vw, 100vw"
            className="absolute inset-0 -z-20 bg-ink-soft"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{promo.eyebrow}</p>
          <h3 className="mt-2 max-w-xs font-display text-3xl font-light leading-tight sm:text-4xl">
            {promo.title}
          </h3>
          <div className="mt-5">
            <Button asChild variant="light" size="sm">
              <Link href="/package">{promo.cta}</Link>
            </Button>
          </div>
        </article>
      ))}
    </section>
  );
}
