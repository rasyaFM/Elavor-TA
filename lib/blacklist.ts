import connectMongoDB from "@/lib/mongodb";
import Blacklist from "@/models/blacklist";
import { normalizeEmail, normalizePhone } from "@/lib/identity";

const contact = (process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "").trim();

export const BLOCKED_IDENTITY_MESSAGE =
  "Email atau nomor telepon ini tidak dapat digunakan karena terkait akun yang telah diblokir." +
  (contact ? ` Jika ini keliru, hubungi admin Elavor di ${contact}.` : "");

/** Cari entri blacklist yang cocok dengan email dan/atau telepon (sudah dinormalisasi di sini). */
export async function findBlacklisted(identity: { email?: unknown; phone?: unknown }) {
  const email = identity.email ? normalizeEmail(identity.email) : "";
  const phone = identity.phone ? normalizePhone(identity.phone) : "";
  const conditions: Record<string, string>[] = [];
  if (email) conditions.push({ email });
  if (phone) conditions.push({ phone });
  if (conditions.length === 0) return null;

  await connectMongoDB();
  return Blacklist.findOne({ $or: conditions }).lean();
}
