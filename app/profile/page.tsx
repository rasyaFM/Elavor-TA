"use client";

import EditProfileModal from "@/components/module/profile/EditProfileModal";
import SectionHeaders from "@/components/sectionHeaders";
import { rupiah } from "@/lib/utils";
import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const userSafe: IUserSession = session?.user ?? {};
  const userId = userSafe.id;

  const [userProfile, setUserProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfileData = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const [userRes, orderRes] = await Promise.all([
        fetch(`/api/user/${id}`),
        fetch(`/api/order/user/${id}`),
      ]);

      if (userRes.ok) {
        const userData = await userRes.json();
        if (userData?.user) setUserProfile(userData.user);
      }

      if (orderRes.ok) {
        const orderData = await orderRes.json();
        if (Array.isArray(orderData?.orderDatas)) {
          setOrders(orderData.orderDatas);
        } else if (orderData?.orderDatas) {
          setOrders([orderData.orderDatas]);
        } else {
          setOrders([]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch profile data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated" && userId) {
      fetchProfileData(userId);
    } else if (status === "unauthenticated") {
      setIsLoading(false);
    }
  }, [status, userId, fetchProfileData]);

  const getStatusBadgeClass = (orderStatus?: string) => {
    const normalized = orderStatus?.toLowerCase() || "";
    if (normalized === "decline" || normalized === "rejected" || normalized === "cancelled") {
      return "badge badge-error text-white font-semibold";
    }
    if (normalized === "requested" || normalized === "pending") {
      return "badge badge-warning text-white font-semibold";
    }
    return "badge badge-success text-white font-semibold";
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20 text-gray-500 text-sm">
        Memuat data profil...
      </div>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div
        className={`grid grid-cols-1 ${
          userSafe.role === "klien" ? "lg:grid-cols-2" : "max-w-xl mx-auto"
        } gap-8 items-start`}
      >
        {/* Kartu Profil Pengguna */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <SectionHeaders mainHeader="Profile" subHeader="Account Details" />
          </div>

          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Full Name
              </dt>
              <dd className="mt-1 text-base font-medium text-gray-900">
                {userProfile?.name || "-"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Email
              </dt>
              <dd className="mt-1 text-base text-gray-700 italic">
                {userProfile?.email || "-"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Phone Number
              </dt>
              <dd className="mt-1 text-base text-gray-800">
                {userProfile?.phone || "Belum diisi"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Address
              </dt>
              <dd className="mt-1 text-base text-gray-800 leading-relaxed">
                {userProfile?.address || "Belum diisi"}
              </dd>
            </div>
          </dl>

          <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="button"
              className="btn btn-primary btn-outline rounded-xl"
              onClick={() =>
                (
                  document?.getElementById("edit_user_modal") as HTMLDialogElement
                )?.showModal()
              }
            >
              Edit Profile
            </button>
          </div>
        </div>

        {/* Kartu Riwayat Pesanan (Khusus Role Klien) */}
        {userSafe.role === "klien" && (
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm">
            <div className="mb-6 border-b border-gray-100 pb-4">
              <SectionHeaders mainHeader="My Orders" subHeader="Booking History" />
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-10 space-y-3">
                <p className="text-sm text-gray-500">
                  Anda belum memiliki riwayat pemesanan paket.
                </p>
                <Link
                  href="/package"
                  className="inline-block btn btn-sm btn-primary rounded-xl"
                >
                  Jelajahi Paket
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((item) => (
                  <div
                    key={item._id}
                    className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-gray-400 uppercase font-semibold">
                          Package Name
                        </p>
                        <h3 className="font-bold text-gray-900 text-base">
                          {item?.package?.name || "Custom Package"}
                        </h3>
                      </div>
                      <span className={getStatusBadgeClass(item?.status)}>
                        {item?.status || "Requested"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm pt-2 border-t border-gray-100">
                      <div>
                        <p className="text-xs text-gray-400">Total Price</p>
                        <p className="font-semibold text-gray-800">
                          {typeof item?.totalPrice === "number"
                            ? rupiah(item.totalPrice)
                            : item?.totalPrice || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Event Date</p>
                        <p className="font-medium text-gray-800">
                          {item?.time
                            ? new Date(item.time).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "-"}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <Link
                        href={`/order/${item._id}`}
                        className="btn btn-sm btn-outline btn-primary rounded-lg"
                      >
                        Order Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {userProfile && userId && (
        <EditProfileModal
          data={userProfile}
          success={() => fetchProfileData(userId)}
        />
      )}
    </section>
  );
}
