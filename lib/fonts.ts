import { Inter, Outfit } from "next/font/google";

// Font isi (body) — mudah dibaca di layar kecil
export const fontBody = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Font judul (display) — geometris, tampil elegan di bobot tipis maupun tebal
export const fontDisplay = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
