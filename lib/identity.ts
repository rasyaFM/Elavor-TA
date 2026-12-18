// Normalisasi identitas (email & nomor telepon) agar blacklist tidak bisa dihindari
// dengan variasi penulisan. Fungsi murni → mudah diuji.

/**
 * Email: huruf kecil + trim. Khusus Gmail/Googlemail:
 *  - titik di bagian lokal diabaikan (a.b@gmail.com == ab@gmail.com)
 *  - bagian setelah "+" diabaikan (ab+promo@gmail.com == ab@gmail.com)
 *  - googlemail.com disamakan dengan gmail.com
 */
export function normalizeEmail(input: unknown): string {
  const value = String(input ?? "").trim().toLowerCase();
  const at = value.lastIndexOf("@");
  if (at < 1) return value;
  let local = value.slice(0, at);
  let domain = value.slice(at + 1);
  if (domain === "googlemail.com") domain = "gmail.com";
  if (domain === "gmail.com") {
    local = local.split("+")[0].replace(/\./g, "");
  }
  return `${local}@${domain}`;
}

/**
 * Telepon: hanya digit, format Indonesia diseragamkan ke awalan 62.
 *  "0812-3456-789", "+62 812 3456 789", "62812 3456 789", "812 3456 789" → "628123456789"
 */
export function normalizePhone(input: unknown): string {
  let digits = String(input ?? "").replace(/\D/g, "");
  if (!digits) return "";
  digits = digits.replace(/^0+(?!$)/, (m) => (digits.startsWith("62") ? m : ""));
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) digits = digits.slice(1);
  return "62" + digits;
}

/** Format nomor telepon yang diterima form (angka, spasi, +, -, kurung; 8–20 karakter). */
export const PHONE_PATTERN = /^[0-9+\-\s()]{8,20}$/;

export function isValidPhone(input: unknown): boolean {
  const raw = String(input ?? "").trim();
  if (!PHONE_PATTERN.test(raw)) return false;
  const n = normalizePhone(raw);
  return n.length >= 10 && n.length <= 15;
}
