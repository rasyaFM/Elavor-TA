import OrderManager from "@/components/module/dashboard/order/OrderManager";

export const metadata = { title: "Order" };

// Halaman hanya memanggil komponen.
export default function Page() {
  return <OrderManager />;
}
