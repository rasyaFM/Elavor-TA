import MakeOrder from "@/components/module/order/make/MakeOrder";

export const metadata = { title: "Formulir Pemesanan" };

// Halaman hanya memanggil komponen. Logika ada di components/module/order/make/MakeOrder.tsx
export default function MakeOrderPage() {
  return <MakeOrder />;
}
