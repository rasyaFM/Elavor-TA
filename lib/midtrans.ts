// @ts-expect-error midtrans-client does not ship with TypeScript type declarations
import MidTrans from "midtrans-client";

// Satu instance Snap untuk seluruh server (pembuatan token + cek status transaksi)
export const snap = new MidTrans.Snap({
  isProduction: false, // ganti true saat produksi
  serverKey: process.env.SERVER_MIDTRANS || "",
  clientKey: process.env.CLIENT_MIDTRANS || "",
});
