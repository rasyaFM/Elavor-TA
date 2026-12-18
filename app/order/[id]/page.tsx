import OrderPage from "@/components/module/order/OrderPage";

export const metadata = { title: "Detail Pesanan" };

// Halaman hanya memanggil komponen. Logika ada di components/module/order/OrderPage.tsx
export default function OrderDetailPage() {
  return <OrderPage />;
}
