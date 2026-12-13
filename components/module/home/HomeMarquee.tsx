const words = ["Elavor", "Event Organizer", "Dibuat dengan sepenuh hati", "Terverifikasi"];

// Teks berjalan dekoratif (disembunyikan dari screen reader)
export default function HomeMarquee() {
  const row = [...words, ...words];
  return (
    <div aria-hidden className="overflow-hidden py-2">
      <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-display text-4xl font-light text-ink/20 sm:text-6xl">
        {[...row, ...row].map((word, i) => (
          <span key={i} className="flex items-center gap-8">
            {word}
            <span className="text-gold">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
