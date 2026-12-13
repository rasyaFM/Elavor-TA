import AssetImage from "@/components/ui/asset-image";
import SectionHeaders from "@/components/sectionHeaders";

// Tiga foto inspirasi. Ganti `image` dengan path aset Anda.
const shots = [
  // ASSET: galeri 1 — rasio 4:5, min 800×1000px → /public/home/gallery-1.jpg
  { image: undefined as string | undefined, label: "Galeri 1 800×1000", alt: "Inspirasi dekorasi acara" },
  // ASSET: galeri 2 — rasio 4:5, min 800×1000px → /public/home/gallery-2.jpg
  { image: undefined as string | undefined, label: "Galeri 2 800×1000", alt: "Inspirasi panggung acara" },
  // ASSET: galeri 3 — rasio 4:5, min 800×1000px → /public/home/gallery-3.jpg
  { image: undefined as string | undefined, label: "Galeri 3 800×1000", alt: "Inspirasi penataan ruang acara" },
];

export default function HomeGallery() {
  return (
    <section aria-labelledby="gallery-title" className="space-y-8">
      <div id="gallery-title">
        <SectionHeaders subHeader="Galeri" mainHeader="Inspirasi untuk Acara Anda" />
      </div>
      {/* HP: geser horizontal; tablet ke atas: 3 kolom */}
      <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {shots.map((shot) => (
          <li key={shot.label} className="w-[78%] shrink-0 snap-center sm:w-auto">
            <AssetImage
              src={shot.image}
              alt={shot.alt}
              label={shot.label}
              sizes="(min-width:640px) 33vw, 78vw"
              className="aspect-[4/5] rounded-3xl"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
