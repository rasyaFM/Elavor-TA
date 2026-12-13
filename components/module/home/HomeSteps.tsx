import SectionHeaders from "@/components/sectionHeaders";

const steps = [
  { no: "01", title: "Pilih Paket", text: "Telusuri katalog dan pilih paket Event Organizer yang sesuai dengan acara Anda." },
  { no: "02", title: "Kustomisasi", text: "Tambahkan add-ons yang dibutuhkan; total biaya dihitung otomatis." },
  { no: "03", title: "Bayar & Pantau", text: "Bayar bertahap lewat Midtrans, lalu pantau pesanan Anda dari akun." },
];

export default function HomeSteps() {
  return (
    <section aria-labelledby="steps-title" className="space-y-10">
      <div id="steps-title">
        <SectionHeaders subHeader="Cara Kerja" mainHeader="Tiga Langkah Menuju Acara Anda" />
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.no} className="relative rounded-3xl border border-mist bg-white p-6 shadow-soft">
            <span className="font-display text-5xl font-light text-gold-deep">{step.no}</span>
            <h3 className="mt-4 font-display text-xl font-medium">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
