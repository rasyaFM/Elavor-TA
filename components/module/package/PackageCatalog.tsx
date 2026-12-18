"use client";

import SectionHeaders from "@/components/sectionHeaders";
import { Button } from "@/components/ui/button";
import { explainStatus } from "@/lib/http-error";
import { categoryName, type TPackage } from "@/lib/hooks/use-packages";
import React, { useEffect, useMemo, useState } from "react";
import CardPack from "./CardPack";
import FilterPack from "./Filter";
import SearchBar from "./SearchBar";

// Seluruh logika katalog (fetch + filter) ada di sini; app/package/page.tsx hanya memanggil komponen ini.
export default function PackageCatalog() {
  const [packages, setPackages] = useState<TPackage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      setIsLoading(true);
      setIsError(false);
      try {
        const res = await fetch("/api/package");
        if (!res.ok) throw new Error(explainStatus(res.status));
        const data = await res.json();
        setPackages(Array.isArray(data?.packageDatas) ? data.packageDatas : []);
      } catch (error) {
        console.error("Fetch packages error:", error);
        setPackages([]);
        setIsError(true);
        setErrorMessage(error instanceof Error ? error.message : "Gagal memuat daftar paket.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchPackages();
  }, []);

  // Pencarian + kategori digabung tanpa saling menimpa
  const filteredPackages = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const cat = selectedCategory.toLowerCase().trim();
    return packages.filter((item) => {
      const nameMatch =
        !q ||
        item.name?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q);
      const categoryMatch = !cat || categoryName(item).toLowerCase().includes(cat);
      return nameMatch && categoryMatch;
    });
  }, [packages, searchQuery, selectedCategory]);

  const handleResetFilter = () => {
    setSearchQuery("");
    setSelectedCategory("");
  };

  return (
    <section aria-labelledby="catalog-title" className="space-y-8 pb-8">
      {/* Banner judul + pencarian */}
      <div className="rounded-4xl bg-ink px-5 py-10 text-canvas sm:px-10 sm:py-14">
        <div id="catalog-title">
          <SectionHeaders
            tone="dark"
            subHeader="Jelajahi Paket"
            mainHeader="Katalog Event Organizer"
          />
        </div>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-canvas/75 sm:text-base">
          Pilih paket utama acara Anda dan kustomisasi dengan berbagai layanan add-ons.
        </p>
        <div className="mx-auto mt-8 max-w-xl">
          <SearchBar onSearch={setSearchQuery} />
        </div>
      </div>

      <FilterPack value={selectedCategory} onChange={setSelectedCategory} />

      <div aria-live="polite">
        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            aria-busy="true"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-3xl bg-mist" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow-soft">
            <p className="font-medium text-ink">Katalog belum dapat dimuat.</p>
            <p className="mt-1 text-sm text-ink/70">{errorMessage || "Periksa koneksi Anda lalu coba lagi."}</p>
            <Button className="mt-5" size="sm" onClick={() => window.location.reload()}>
              Muat Ulang
            </Button>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center shadow-soft">
            <p className="font-medium text-ink">
              {packages.length === 0
                ? "Belum ada paket yang tersedia."
                : "Tidak ada paket yang sesuai dengan pencarian Anda."}
            </p>
            {(searchQuery || selectedCategory) && (
              <Button className="mt-5" variant="outline" size="sm" onClick={handleResetFilter}>
                Reset Filter
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-ink/60">
              Menampilkan {filteredPackages.length} paket
            </p>
            <CardPack data={filteredPackages} />
          </>
        )}
      </div>
    </section>
  );
}
