"use client";

import HeroPackage from "@/components/module/package/id/HeroPackage";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function PackageDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [packageData, setPackageData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchPackageDetail = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const res = await fetch(`/api/package/${id}`);
        if (!res.ok) {
          throw new Error("Gagal memuat detail paket.");
        }
        const data = await res.json();
        if (data?.packageDatas) {
          setPackageData(data.packageDatas);
        } else {
          setErrorMessage("Paket tidak ditemukan.");
        }
      } catch (error) {
        console.error("Fetch package detail error:", error);
        setErrorMessage(
          error instanceof Error ? error.message : "Terjadi kesalahan sistem."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackageDetail();
  }, [id]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      {isLoading && (
        <div className="flex justify-center items-center py-20 text-gray-500 text-sm">
          Memuat informasi paket...
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-center text-sm">
          {errorMessage}
        </div>
      )}

      {!isLoading && !errorMessage && packageData && (
        <HeroPackage data={packageData} />
      )}
    </div>
  );
}
