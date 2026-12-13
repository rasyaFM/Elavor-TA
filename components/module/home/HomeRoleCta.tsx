"use client";

import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import SectionHeaders from "@/components/sectionHeaders";

// CTA penutup yang berubah sesuai role user (logika dipindahkan dari app/page.tsx)
export default function HomeRoleCta() {
  const { data: session } = useSession();
  const user: IUserSession = session?.user ?? {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const handleOrganizerRequest = async (id: string) => {
    if (!id || isSubmitting || hasRequested) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/user/request/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.message || "Gagal mengajukan permintaan.");
      }
      setHasRequested(true);
      setFeedback({ type: "ok", text: "Berhasil mengajukan permintaan untuk menjadi Event Organizer!" });
    } catch (error) {
      console.error("Organizer request error:", error);
      setFeedback({
        type: "error",
        text: error instanceof Error ? error.message : "Terjadi kesalahan saat mengirim pengajuan.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const cta =
    user.role === "klien"
      ? {
          sub: "Jadi Mitra",
          main: "Ingin Menjadi Event Organizer?",
          text: "Bergabunglah sebagai mitra EO terverifikasi di Elavor.",
        }
      : user.role === "admin" || user.role === "organizer"
      ? {
          sub: "Selamat Datang Kembali",
          main: "Kelola Event Anda",
          text: "Kelola paket layanan, add-ons, dan pesanan klien Anda.",
        }
      : {
          sub: "Mitra Acara Anda",
          main: "Butuh Event Organizer?",
          text: "Daftar sekarang dan wujudkan acara impian Anda bersama Elavor.",
        };

  return (
    <section
      aria-labelledby="cta-title"
      className="rounded-4xl bg-ink px-6 py-14 text-center text-canvas sm:px-12 sm:py-20"
    >
      <div id="cta-title">
        <SectionHeaders tone="dark" subHeader={cta.sub} mainHeader={cta.main} />
      </div>
      <p className="mx-auto mt-4 max-w-md text-sm text-canvas/75 sm:text-base">{cta.text}</p>

      <div className="mt-8 flex flex-col items-center gap-3">
        {user.role === "klien" && (
          <Button
            type="button"
            variant="gold"
            size="lg"
            disabled={isSubmitting || hasRequested}
            onClick={() => handleOrganizerRequest(user.id || "")}
          >
            {isSubmitting ? "Mengirim Pengajuan..." : hasRequested ? "Pengajuan Terkirim" : "Ajukan Jadi Organizer"}
          </Button>
        )}
        {(user.role === "admin" || user.role === "organizer") && (
          <Button asChild variant="gold" size="lg">
            <Link href="/dashboard">Buka Dashboard</Link>
          </Button>
        )}
        {!user.role && (
          <Button asChild variant="gold" size="lg">
            <Link href="/register">Daftar Sekarang</Link>
          </Button>
        )}
        <p
          role="status"
          aria-live="polite"
          className={feedback?.type === "error" ? "text-sm text-red-300" : "text-sm text-gold"}
        >
          {feedback?.text}
        </p>
      </div>
    </section>
  );
}
