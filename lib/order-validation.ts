// Validasi & perhitungan pesanan di SERVER.
// Prinsip: harga, nama paket, organizer, dan identitas pemesan TIDAK pernah dipercaya dari browser.
// Semua dihitung ulang dari data paket di database dan session login.

export const MAX_PAYMENTS = 3;
const MAX_REQUEST_ITEMS = 20;
const MAX_REQUEST_PRICE = 1_000_000_000; // batas wajar harga item permintaan klien
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

type TFail = { ok: false; status: number; message: string };
type TOk<T> = { ok: true; value: T };

export type TPackageSource = {
  _id: unknown;
  name: string;
  price: number;
  userId: string;
  image?: string;
  category?: { id?: string | number; name?: string };
  customItem?: { name: string; price: number; description?: string }[];
};

export type TSessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
};

export type TBuiltOrder = {
  profile: Record<string, string>;
  package: Record<string, unknown>;
  organizerId: string;
  time: Date;
  totalPrice: number;
  transaction: { id: number; price: number; status: "Unpaid" }[];
  customItem: { id: number; name: string; price: number; request?: true }[];
};

const fail = (status: number, message: string): TFail => ({ ok: false, status, message });

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Bagi total ke n pembayaran dalam rupiah bulat; sisa pembulatan masuk ke pembayaran terakhir. */
export function splitPayments(total: number, n: number) {
  const base = Math.floor(total / n);
  return Array.from({ length: n }, (_, i) => ({
    id: i + 1,
    price: i === n - 1 ? total - base * (n - 1) : base,
    status: "Unpaid" as const,
  }));
}

export function buildOrder(
  input: any,
  pkg: TPackageSource,
  user: TSessionUser,
  now: Date = new Date()
): TOk<TBuiltOrder> | TFail {
  // 1) Jumlah termin
  const numberOfPayment = Number(input?.numberOfPayment);
  if (!Number.isInteger(numberOfPayment) || numberOfPayment < 1 || numberOfPayment > MAX_PAYMENTS) {
    return fail(400, `Jumlah pembayaran harus 1 sampai ${MAX_PAYMENTS}.`);
  }

  // 2) Tanggal acara
  const time = new Date(input?.time);
  if (!input?.time || Number.isNaN(time.getTime())) {
    return fail(400, "Tanggal acara tidak valid.");
  }
  if (time.getTime() < now.getTime() - ONE_DAY_MS) {
    return fail(400, "Tanggal acara tidak boleh di masa lalu.");
  }

  // 3) Data pemesan: identitas dari session, hanya alamat/kontak dari form
  const form = input?.profile ?? {};
  const profile = {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    address: text(form.address, 300),
    phone: text(form.phone, 20),
    postalCode: text(form.postalCode, 12),
    city: text(form.city, 100),
    country: text(form.country, 100),
  };
  if (!profile.address || !profile.phone || !profile.postalCode || !profile.city || !profile.country) {
    return fail(400, "all field are required");
  }
  if (!/^[0-9+\-\s()]{8,20}$/.test(profile.phone)) {
    return fail(400, "Format nomor telepon tidak valid.");
  }

  // 4) Item: add-on dicocokkan dengan paket (harga dari server); item permintaan klien divalidasi
  const rawItems: unknown[] = Array.isArray(input?.customItem) ? input.customItem : [];
  if (rawItems.length > MAX_REQUEST_ITEMS + (pkg.customItem?.length ?? 0)) {
    return fail(400, "Terlalu banyak item.");
  }
  const available = (pkg.customItem ?? []).map((item, index) => ({ ...item, index, used: false }));
  const items: TBuiltOrder["customItem"] = [];
  let requestCount = 0;

  for (const raw of rawItems) {
    const item = (raw ?? {}) as Record<string, unknown>;
    const name = text(item.name, 100);
    if (!name) return fail(400, "Nama item tidak boleh kosong.");

    if (item.request === true) {
      const price = Number(item.price);
      if (!Number.isFinite(price) || price <= 0 || price > MAX_REQUEST_PRICE) {
        return fail(400, `Harga item "${name}" tidak valid.`);
      }
      requestCount += 1;
      if (requestCount > MAX_REQUEST_ITEMS) return fail(400, "Terlalu banyak item permintaan.");
      items.push({ id: items.length + 1, name, price: Math.round(price), request: true });
    } else {
      const match = available.find((a) => !a.used && a.name === name);
      if (!match) return fail(400, `Add-on "${name}" tidak tersedia pada paket ini.`);
      match.used = true;
      items.push({ id: items.length + 1, name: match.name, price: match.price });
    }
  }

  // 5) Total dihitung ulang dari harga paket di server
  const totalPrice = Math.round(pkg.price + items.reduce((sum, i) => sum + i.price, 0));
  if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
    return fail(400, "Total harga tidak valid.");
  }

  // Jika total di browser berbeda (mis. harga paket baru berubah), minta klien memuat ulang.
  if (input?.totalPrice !== undefined && Math.round(Number(input.totalPrice)) !== totalPrice) {
    return fail(409, "Harga paket telah berubah. Muat ulang halaman untuk melihat total terbaru.");
  }

  return {
    ok: true,
    value: {
      profile,
      package: {
        id: String(pkg._id),
        name: pkg.name,
        price: pkg.price,
        category: pkg.category?.name,
        organizerId: pkg.userId,
        image: pkg.image,
      },
      organizerId: pkg.userId,
      time,
      totalPrice,
      transaction: splitPayments(totalPrice, numberOfPayment),
      customItem: items,
    },
  };
}
