import { BadgeCheck, ShieldCheck, SlidersHorizontal, WalletCards } from "lucide-react";
import SectionHeaders from "@/components/sectionHeaders";

const features = [
  {
    Icon: BadgeCheck,
    title: "EO Terverifikasi",
    text: "Jaringan penyelenggara acara berpengalaman agar setiap detail berjalan profesional.",
  },
  {
    Icon: SlidersHorizontal,
    title: "Custom Paket & Add-Ons",
    text: "Tambahkan layanan ekstra sesuai kebutuhan, dengan perhitungan biaya otomatis dan transparan.",
  },
  {
    Icon: WalletCards,
    title: "Pembayaran Termin",
    text: "Bayar bertahap (installment) dengan sistem yang terintegrasi langsung dengan Midtrans.",
  },
  {
    Icon: ShieldCheck,
    title: "Transaksi Aman",
    text: "Pembayaran diproses lewat payment gateway Midtrans sehingga dana Anda terlindungi.",
  },
];

export default function HomeWhy() {
  return (
    <section
      id="kenapa-elavor"
      aria-labelledby="why-title"
      className="scroll-mt-28 rounded-4xl bg-ink px-5 py-12 text-canvas sm:px-10 sm:py-16"
    >
      <div id="why-title">
        <SectionHeaders
          tone="dark"
          subHeader="Kenapa Elavor"
          mainHeader="Layanan Event, Disempurnakan."
        />
      </div>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ Icon, title, text }) => (
          <li key={title} className="rounded-3xl bg-canvas p-6 text-ink">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold">
              <Icon className="h-6 w-6" aria-hidden />
            </span>
            <h3 className="mt-5 font-display text-lg font-medium">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
