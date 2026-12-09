"use client";

import { useState } from "react";
import Hero from "@/components/hero";
import RecPack from "@/components/recommended";
import SectionHeaders from "@/components/sectionHeaders";
import { useSession } from "next-auth/react";
import Link from "next/link";

export default function Index() {
  const { data: session } = useSession();
  const user: IUserSession = session?.user ?? {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);

  const handleOrganizerRequest = async (id: string) => {
    if (!id || isSubmitting || hasRequested) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/user/request/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Gagal mengajukan permintaan.");
      }

      setHasRequested(true);
      alert("Berhasil mengajukan permintaan untuk menjadi Event Organizer!");
    } catch (error) {
      console.error("Organizer request error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengirim pengajuan."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Menentukan konten header & tombol aksi secara dinamis berdasarkan role user
  function getCtaConfig() {
    if (user.role === "klien") {
      return {
        subHeader: "Wanna Be",
        mainHeader: "An Event Organizer?",
        subtitle: "Bergabunglah sebagai mitra EO terverifikasi di Elavor",
      };
    }
    if (user.role === "admin" || user.role === "organizer") {
      return {
        subHeader: "Welcome Back",
        mainHeader: "Manage Your Events",
        subtitle: "Kelola paket layanan, add-ons, dan pesanan klien Anda",
      };
    }
    return {
      subHeader: "Your Event Partner",
      mainHeader: "Need an Event Organizer?",
      subtitle: "Daftar sekarang dan wujudkan acara impian Anda bersama Elavor",
    };
  }

  const cta = getCtaConfig();

  return (
    <div className="space-y-12 pb-16">
      <Hero />
      <RecPack />

      {/* Section Tentang Elavor & CTA Dinamis */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 my-8">
        <div className="text-center">
          <SectionHeaders
            subHeader={cta.subHeader}
            mainHeader={cta.mainHeader}
          />
          <p className="text-sm font-medium text-primary mt-2">
            {cta.subtitle}
          </p>
        </div>

        {/* Deskripsi Utama (Tidak Duplikat) */}
        <div className="text-gray-600 max-w-2xl text-center mx-auto mt-4 space-y-4 leading-relaxed">
          <p>
            Selamat datang di <span className="font-semibold text-gray-800">Elavor</span>, 
            marketplace Event Organizer pilihan untuk merencanakan berbagai acara—mulai dari 
            pernikahan, konser musik, konferensi bisnis, hingga perayaan spesial.
          </p>
          <p>
            Dengan fitur <span className="font-semibold text-gray-800">Custom Add-Ons</span> dan 
            sistem pembayaran bertahap yang terintegrasi, Anda memiliki kendali penuh 
            untuk menyesuaikan detail acara bersama EO terverifikasi.
          </p>
        </div>

        {/* 3 Kartu Keunggulan Platform */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 text-left">
          <div className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-gray-900 text-lg mb-2">
              EO Terverifikasi
            </h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Jaringan penyelenggara acara berpengalaman untuk memastikan setiap detail berjalan profesional.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-gray-900 text-lg mb-2">
              Custom Paket & Add-Ons
            </h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Tambahkan layanan ekstra sesuai kebutuhan acara dengan perhitungan biaya otomatis dan transparan.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition">
            <h3 className="font-semibold text-gray-900 text-lg mb-2">
              Pembayaran Termin Aman
            </h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Mendukung pembayaran bertahap (installment) yang terintegrasi langsung dengan Midtrans.
            </p>
          </div>
        </div>

        {/* Tombol Aksi Sesuai Role */}
        <div className="text-center mt-10">
          {user.role === "klien" && (
            <button
              type="button"
              disabled={isSubmitting || hasRequested}
              onClick={() => handleOrganizerRequest(user?.id || "")}
              className="uppercase bg-primary text-white font-medium rounded-full px-8 py-3 shadow-sm hover:bg-third hover:text-second transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? "Mengirim Pengajuan..."
                : hasRequested
                ? "Pengajuan Terkirim"
                : "Request to Be Organizer"}
            </button>
          )}

          {(user.role === "admin" || user.role === "organizer") && (
            <Link
              href="/dashboard"
              className="inline-block uppercase bg-primary text-white font-medium rounded-full px-8 py-3 shadow-sm hover:bg-third hover:text-second transition"
            >
              Go to My Dashboard
            </Link>
          )}

          {!user.role && (
            <Link
              href="/register"
              className="inline-block uppercase bg-primary text-white font-medium rounded-full px-8 py-3 shadow-sm hover:bg-third hover:text-second transition"
            >
              Register Here
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
