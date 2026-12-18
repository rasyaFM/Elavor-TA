// Kontak resmi admin Elavor untuk laporan/banding (mis. akun diblokir).
// Atur di .env.local:   NEXT_PUBLIC_SUPPORT_EMAIL=email-admin@domain-anda.com
// (awalan NEXT_PUBLIC_ wajib agar terbaca di browser; restart `npm run dev` setelah mengubahnya)
export const SUPPORT_EMAIL = (process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "").trim();

export function buildSupportMailto(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
