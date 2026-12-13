/** @type {import('tailwindcss').Config} */
// ============================================================
// ELAVOR DESIGN TOKENS — satu-satunya config Tailwind di proyek ini.
// Palet utama (dari pemilik proyek):
//   ink    #040619  -> teks utama, section gelap, tombol utama
//   gold   #dfa700  -> aksen / CTA (JANGAN dipakai sebagai warna teks di atas
//                      background terang: kontras hanya 1.9:1)
//   canvas #f1f1f1  -> background halaman
//   steel  #637db0  -> aksen sekunder (teks kecil di atas terang: pakai steel-deep)
//   mist   #e2e8f0  -> border, divider, permukaan lembut
// Warna tambahan (dibuat untuk kebutuhan kontras & status): ink-soft,
// gold-deep, steel-deep, success, danger.
// ============================================================
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        // --- shadcn (dipakai components/ui/*) ---
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        primary: { DEFAULT: "#040619", foreground: "#f1f1f1" },
        secondary: { DEFAULT: "#637db0", foreground: "#040619" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },

        // --- palet Elavor ---
        ink: { DEFAULT: "#040619", soft: "#0d1230", line: "#1c2350" },
        gold: { DEFAULT: "#dfa700", deep: "#8a6700", light: "#f6e3a1" },
        canvas: "#f1f1f1",
        steel: { DEFAULT: "#637db0", deep: "#3f5a8f", light: "#c9d4e8" },
        mist: "#e2e8f0",
        success: "#1f7a4d",
        danger: "#b42318",

        // --- ALIAS LEGACY: halaman lama masih memakai nama ini.
        // Hapus setelah semua halaman dimigrasi (cek: grep -rn "bg-second\|text-third\|bg-fourth").
        second: "#f1f1f1",
        third: "#3f5a8f",
        fourth: "#040619",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(4,6,25,.04), 0 8px 24px -12px rgba(4,6,25,.12)",
        lift: "0 2px 4px rgba(4,6,25,.06), 0 20px 40px -16px rgba(4,6,25,.22)",
      },
      keyframes: {
        "accordion-down": { from: { height: 0 }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: 0 } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "fade-up": { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "translateY(0)" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        marquee: "marquee 28s linear infinite",
        "fade-up": "fade-up .6s ease-out both",
      },
    },
  },
  // DaisyUI masih dipertahankan SEMENTARA untuk halaman yang belum dimigrasi.
  // Tema "elavor" memetakan komponen daisy (btn, card, menu) ke palet baru.
  daisyui: {
    logs: false,
    darkTheme: "elavor",
    themes: [
      {
        elavor: {
          primary: "#040619",
          "primary-content": "#f1f1f1",
          secondary: "#637db0",
          "secondary-content": "#040619",
          accent: "#dfa700",
          "accent-content": "#040619",
          neutral: "#040619",
          "neutral-content": "#f1f1f1",
          "base-100": "#ffffff",
          "base-200": "#f1f1f1",
          "base-300": "#e2e8f0",
          "base-content": "#040619",
        },
      },
    ],
  },
  plugins: [require("tailwindcss-animate"), require("daisyui")],
};
