"use client";

import OrderDetails from "@/components/module/order/OrderDetails";
import { useSession } from "next-auth/react";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function OrderDetailPage() {
  const { data: session } = useSession();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [orderData, setOrderData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!id) return;

    const fetchOrderDetail = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const res = await fetch(`/api/order/${id}`);
        if (!res.ok) {
          throw new Error(
            res.status === 403
              ? "Anda tidak memiliki akses ke pesanan ini."
              : "Gagal memuat detail pesanan."
          );
        }
        const data = await res.json();
        if (data?.orderDatas) {
          setOrderData(data.orderDatas);
        } else {
          setErrorMessage("Data pesanan tidak ditemukan.");
        }
      } catch (error) {
        console.error("Fetch order detail error:", error);
        setErrorMessage(
          error instanceof Error ? error.message : "Terjadi kesalahan sistem."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrderDetail();
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      {isLoading && (
        <div className="flex justify-center items-center py-20 text-gray-500 text-sm">
          Memuat detail pesanan...
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-center text-sm">
          {errorMessage}
        </div>
      )}

      {!isLoading && !errorMessage && orderData && (
        <OrderDetails userInfo={session?.user} data={orderData} />
      )}
    </div>
  );
}
