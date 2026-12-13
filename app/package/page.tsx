import PackageCatalog from "@/components/module/package/PackageCatalog";

export const metadata = { title: "Katalog Paket" };

// Halaman hanya memanggil komponen. Logika ada di components/module/package/PackageCatalog.tsx
export default function PackageCatalogPage() {
  return <PackageCatalog />;
}
