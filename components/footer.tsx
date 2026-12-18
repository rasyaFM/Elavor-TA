import Image from "next/image"
import CustomLink from "./custom-link"
import { Instagram, Twitter, Youtube } from "lucide-react"
import { SUPPORT_EMAIL } from "@/lib/contact"

const socials = [
  { label: "Instagram", href: "#", Icon: Instagram }, // ISI: URL Instagram resmi
  { label: "YouTube", href: "#", Icon: Youtube },     // ISI: URL YouTube resmi
  { label: "Twitter / X", href: "#", Icon: Twitter }, // ISI: URL Twitter/X resmi
]

export default function Footer() {
  return (
    <footer className="pb-4 pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-4xl bg-ink text-canvas">
        <div className="grid gap-10 p-8 sm:grid-cols-2 sm:p-12 lg:grid-cols-4">
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas">
                {/* ASSET: logo footer — sama dengan logo header, kotak 64×64px */}
                <Image src="/elavor.png" alt="" width={26} height={26} />
              </span>
              <span className="font-display text-xl font-medium">Elavor</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-canvas/70">
              ELAVOR Market Center — sarang para Event Organizer sejak 2024.
            </p>
          </div>

          <nav aria-label="Footer: paket">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Jelajahi</h2>
            <ul className="mt-4 space-y-3 text-sm text-canvas/80">
              <li><CustomLink href="/package" className="hover:text-canvas">Semua Paket</CustomLink></li>
              <li><CustomLink href="/#kenapa-elavor" className="hover:text-canvas">Kenapa Elavor</CustomLink></li>
              <li><CustomLink href="/register" className="hover:text-canvas">Daftar Akun</CustomLink></li>
            </ul>
          </nav>

          <nav aria-label="Footer: perusahaan">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Perusahaan</h2>
            <ul className="mt-4 space-y-3 text-sm text-canvas/80">
              <li><CustomLink href="/#kenapa-elavor" className="hover:text-canvas">Tentang Kami</CustomLink></li>
              {SUPPORT_EMAIL && (
                <li><a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-canvas">Kontak: {SUPPORT_EMAIL}</a></li>
              )}
            </ul>
          </nav>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Ikuti Kami</h2>
            <ul className="mt-4 flex gap-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <CustomLink
                    href={href}
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-canvas/25 hover:bg-canvas hover:text-ink"
                  >
                    <Icon className="h-4 w-4" />
                  </CustomLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Wordmark besar dekoratif */}
        <p
          aria-hidden
          className="select-none px-4 text-center font-display whitespace-nowrap text-[19vw] font-semibold leading-[0.8] tracking-tight text-canvas/10 sm:text-[18vw] lg:text-[15rem]"
        >
          ELAVOR
        </p>

        <p className="border-t border-canvas/10 px-8 py-5 text-center text-xs text-canvas/60 sm:px-12 sm:text-left">
          © {new Date().getFullYear()} ELAVOR Inc. All rights reserved.
        </p>
      </div>
      </div>
    </footer>
  )
}
