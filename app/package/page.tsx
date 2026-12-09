"use client";

import CardPack from "@/components/module/package/CardPack";
import FilterPack from "@/components/module/package/Filter";
import SearchBar from "@/components/module/package/SearchBar";
import SectionHeaders from "@/components/sectionHeaders";
import React, { useEffect, useMemo, useState } from "react";

export default function PackageCatalogPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPackages = async () => {
      setIsLoading(true);
      try {
        const res = await fetch("/api/package");
        if (!res.ok) throw new Error("Gagal memuat daftar paket");
        const data = await res.json();
        setPackages(Array.isArray(data?.packageDatas) ? data.packageDatas : []);
      } catch (error) {
        console.error("Fetch packages error:", error);
        setPackages([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackages();
  }, []);

  // Menggabungkan filter pencarian dan kategori secara bersamaan tanpa saling menimpa
  const filteredPackages = useMemo(() => {
    const normalizedQuery = searchQuery.toLowerCase().trim();
    const normalizedCategory = selectedCategory.toLowerCase().trim();

    return packages.filter((item) => {
      const nameMatch =
        !normalizedQuery ||
        item?.name?.toLowerCase().includes(normalizedQuery) ||
        item?.description?.toLowerCase().includes(normalizedQuery);

      const categoryName =
        typeof item?.category === "string"
          ? item.category
          : item?.category?.name || "";
      const categoryMatch =
        !normalizedCategory ||
        categoryName.toLowerCase().includes(normalizedCategory);

      return nameMatch && categoryMatch;
    });
  }, [packages, searchQuery, selectedCategory]);

  const handleResetFilter = () => {
    setSearchQuery("");
    setSelectedCategory("");
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 min-h-[70vh]">
      <div className="text-center mb-6">
        <SectionHeaders
          subHeader="Explore Packages"
          mainHeader="Event Organizer Catalog"
        />
        <p className="text-sm text-gray-500 mt-2">
          Pilih paket utama acara Anda dan kustomisasi dengan berbagai layanan add-ons
        </p>
      </div>

      {/* Bar Pencarian & Filter Kategori */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-3 max-w-2xl mx-auto">
        <div className="w-full sm:flex-1">
          <SearchBar onSearch={(value) => setSearchQuery(value)} />
        </div>
        <div className="w-full sm:w-auto">
          <FilterPack onChange={(value) => setSelectedCategory(value)} />
        </div>
      </div>

      {/* Konten Hasil Paket */}
      <div className="mt-10 mb-16">
        {isLoading ? (
          <div className="flex justify-center items-center py-20 text-gray-500 text-sm">
            Memuat katalog paket...
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <p className="text-gray-600 font-medium">
              Tidak ada paket yang sesuai dengan pencarian Anda.
            </p>
            {(searchQuery || selectedCategory) && (
              <button
                type="button"
                onClick={handleResetFilter}
                className="btn btn-sm btn-outline btn-primary rounded-xl"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <CardPack data={filteredPackages} />
        )}
      </div>
    </section>
  );
}
