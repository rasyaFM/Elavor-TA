"use client";

import Table from "@/components/common/Table";
import { STATUS_LABEL, type TOrderStatus } from "@/lib/order-status";
import { rupiah } from "@/lib/utils";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";

// Server yang menentukan cakupan data:
//  - admin     : semua pesanan
//  - organizer : hanya pesanan miliknya (diambil dari login, bukan dari parameter di sini)
const OrderTable = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const user: IUserSession = session?.user ?? {};
  const isAdmin = user.role === "admin";

  const [datas, setDatas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/order");
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || "Gagal memuat pesanan.");
      setDatas(Array.isArray(json?.orderDatas) ? json.orderDatas : []);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Terjadi kesalahan." });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Tunggu session siap supaya tidak memanggil API sebelum identitas diketahui
  useEffect(() => {
    if (status === "authenticated") loadData();
  }, [status, loadData]);

  const tableColumn: TColumn[] = [
    {
      header: "Package Name",
      field: "name",
      bodyTemplate: (data) => data.package?.name,
    },
    {
      header: "Customer",
      field: "customer",
      bodyTemplate: (data) => data.profile?.name,
    },
    {
      header: "Event Date",
      field: "time",
      bodyTemplate: (data) => (data.time ? new Date(data.time).toLocaleDateString("id-ID") : "-"),
    },
    {
      header: "Price",
      field: "totalPrice",
      bodyTemplate: (data) => rupiah(data.totalPrice),
    },
    {
      header: "Status",
      field: "status",
      bodyTemplate: (data) => STATUS_LABEL[data.status as TOrderStatus] ?? data.status,
    },
    {
      header: "Category",
      field: "category",
      bodyTemplate: (data) => data.package?.category,
    },
  ];

  // "Edit" membuka halaman detail, tempat organizer menerima/menolak/menyelesaikan pesanan
  const handleEdit = (data: any) => {
    router.push("/order/" + data._id);
  };

  // Hapus hanya untuk admin (ditegakkan juga di server) dan ditolak jika sudah ada pembayaran
  const handleDelete = async (data: any) => {
    if (!window.confirm("Hapus pesanan ini secara permanen?")) return;
    setMessage(null);
    try {
      const res = await fetch("/api/order", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: data._id }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || "Gagal menghapus pesanan.");
      setMessage({ type: "ok", text: "Pesanan dihapus." });
      await loadData();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Terjadi kesalahan." });
    }
  };

  return (
    <div className="my-5">
      <div className="flex justify-between items-center my-2">
        <h5 className="text-center">Tabel Order</h5>
      </div>
      {message && (
        <p role="status" className={message.type === "error" ? "mb-2 text-sm text-error" : "mb-2 text-sm text-success"}>
          {message.text}
        </p>
      )}
      {isLoading ? (
        <p className="py-6 text-sm text-gray-500">Memuat pesanan...</p>
      ) : datas.length === 0 ? (
        <p className="py-6 text-sm text-gray-500">Belum ada pesanan masuk.</p>
      ) : (
        <div className="overflow-x-auto">
          <Table
            column={tableColumn}
            datas={datas}
            keys="_id"
            onEdit={handleEdit}
            onDelete={isAdmin ? handleDelete : undefined}
          />
        </div>
      )}
    </div>
  );
};

export default OrderTable;
