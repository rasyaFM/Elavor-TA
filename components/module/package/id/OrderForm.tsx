"use client";

import AddonPicker from "@/components/module/order/make/AddonPicker";
import BuyerForm from "@/components/module/order/make/BuyerForm";
import CustomRequest from "@/components/module/order/make/CustomRequest";
import OrderSummary from "@/components/module/order/make/OrderSummary";
import PaymentTerms from "@/components/module/order/make/PaymentTerms";
import type { TAddon, TBuyer, TBuyerErrors, TRequestItem } from "@/components/module/order/make/types";
import FormField from "@/components/ui/form-field";
import FormSection from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";

type TProps = {
  data: any;
};

// Hanya pemilik akun/admin yang boleh GET /api/user/[id], dan itu cukup untuk mengisi profil sendiri.
const getUser = async (id: string) => {
  try {
    const res = await fetch("/api/user/" + id);
    if (!res.ok) return null;
    const data = await res.json();
    return data.user ?? null;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const emptyBuyer: TBuyer = { address: "", phone: "", postalCode: "", city: "", country: "" };

const OrderForm = ({ data }: Readonly<TProps>) => {
  const { data: session } = useSession();
  const router = useRouter();
  const sessionUser = session?.user as IUserSession | undefined;

  const basePrice = Number(data.price) || 0;
  const addons: TAddon[] = useMemo(
    () =>
      (data.customItem ?? []).map((item: any, index: number) => ({
        key: `addon-${index}`,
        name: item.name,
        price: Number(item.price) || 0,
        description: item.description,
      })),
    [data.customItem]
  );

  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState(""); // diisi di client agar tidak beda zona waktu dengan server
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [requests, setRequests] = useState<TRequestItem[]>([]);
  const [buyer, setBuyer] = useState<TBuyer>(emptyBuyer);
  const [numberOfPayment, setNumberOfPayment] = useState(1);
  const [userProfile, setUserProfile] = useState<any>(null);

  const [errors, setErrors] = useState<TBuyerErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const now = new Date();
    setMinDate(new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);

  // Ambil profil akun sendiri (setelah session siap) dan isi field yang masih kosong
  const sessionUserId = sessionUser?.id;
  useEffect(() => {
    if (!sessionUserId) return;
    getUser(sessionUserId).then((profile) => {
      if (!profile) return;
      setUserProfile(profile);
      setBuyer((prev) => ({
        address: prev.address || profile.address || "",
        phone: prev.phone || profile.phone || "",
        postalCode: prev.postalCode || profile.postalCode || "",
        city: prev.city || profile.city || "",
        country: prev.country || profile.country || "",
      }));
    });
  }, [sessionUserId]);

  const selectedAddons = addons.filter((a) => selected.has(a.key));
  const total = useMemo(
    () =>
      basePrice +
      selectedAddons.reduce((sum, a) => sum + a.price, 0) +
      requests.reduce((sum, r) => sum + r.price, 0),
    [basePrice, selectedAddons, requests]
  );

  const toggleAddon = (key: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const addRequest = (name: string, price: number) =>
    setRequests((prev) => [...prev, { id: Date.now(), name, price, request: true }]);

  const removeRequest = (id: number) => setRequests((prev) => prev.filter((r) => r.id !== id));

  const changeBuyer = (field: keyof TBuyer, value: string) => {
    setBuyer((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): TBuyerErrors => {
    const next: TBuyerErrors = {};
    if (!date) next.date = "Tanggal acara wajib dipilih.";
    else if (minDate && date < minDate) next.date = "Tanggal tidak boleh di masa lalu.";
    if (!buyer.address.trim()) next.address = "Alamat wajib diisi.";
    if (!buyer.phone.trim()) next.phone = "No. telepon wajib diisi.";
    else if (!/^[0-9+\-\s()]{8,20}$/.test(buyer.phone.trim())) next.phone = "Format nomor telepon tidak valid.";
    if (!buyer.postalCode.trim()) next.postalCode = "Kode pos wajib diisi.";
    if (!buyer.city.trim()) next.city = "Kota wajib diisi.";
    if (!buyer.country.trim()) next.country = "Negara wajib diisi.";
    return next;
  };

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError("");

    const found = validate();
    setErrors(found);
    const firstInvalid = (["date", "address", "phone", "postalCode", "city", "country"] as const).find((k) => found[k]);
    if (firstInvalid) {
      document.getElementById(firstInvalid === "date" ? "event-date" : firstInvalid)?.focus();
      return;
    }

    const profileId = userProfile?._id ?? sessionUser?.id;
    if (!profileId) {
      return setSubmitError("Sesi Anda tidak valid. Silakan masuk kembali.");
    }

    const payload = {
      profile: {
        id: profileId,
        name: userProfile?.name ?? sessionUser?.name,
        email: userProfile?.email ?? sessionUser?.email,
        ...buyer,
      },
      packages: {
        id: data._id,
        name: data.name,
        price: data.price,
        category: data.category?.name,
        organizerId: data.userId,
        image: data.image,
      },
      // Tanggal dikirim sebagai ISO string tunggal (sebelumnya array dari flatpickr)
      time: new Date(`${date}T12:00:00`).toISOString(),
      totalPrice: total,
      // Sebelumnya memakai organizer._id dari /api/user/[id] yang ditolak (403) untuk klien → form crash.
      organizerId: data.userId,
      customItem: [
        ...selectedAddons.map((a, i) => ({ id: i + 1, name: a.name, price: a.price })),
        ...requests.map((r) => ({ id: r.id, name: r.name, price: r.price, request: true })),
      ],
      numberOfPayment,
    };

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json().catch(() => null);
      if (res.status === 401) {
        // Sesi berakhir / belum login: arahkan ke login lalu kembali ke form ini
        router.push(`/login?callbackUrl=${encodeURIComponent(`/make-order/${data._id}`)}`);
        return;
      }
      if (!res.ok) {
        throw new Error(
          res.status === 403
            ? json?.message || "Akun Anda tidak diizinkan membuat pesanan."
            : json?.message || "Gagal membuat pesanan. Coba lagi."
        );
      }
      router.push(`/order/${json.data._id}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Terjadi kesalahan sistem.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/package/${data._id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink/70 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke detail paket
        </Link>
        <h1 className="mt-3 font-display text-3xl font-light sm:text-4xl">Formulir Pemesanan</h1>
      </div>

      <form onSubmit={createOrder} noValidate className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <FormSection step={1} title="Tanggal Acara" description="Pilih tanggal pelaksanaan acara Anda.">
            <FormField label="Tanggal" htmlFor="event-date" error={errors.date} className="sm:max-w-xs">
              <Input
                id="event-date"
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                aria-invalid={!!errors.date}
                aria-describedby={errors.date ? "event-date-error" : undefined}
              />
            </FormField>
          </FormSection>

          <FormSection step={2} title="Add-ons Paket" description="Centang layanan tambahan yang Anda inginkan.">
            <AddonPicker addons={addons} selected={selected} onToggle={toggleAddon} />
          </FormSection>

          <FormSection step={3} title="Permintaan Khusus" description="Butuh item lain? Ajukan nama dan harga yang Anda inginkan.">
            <CustomRequest items={requests} onAdd={addRequest} onRemove={removeRequest} />
          </FormSection>

          <FormSection step={4} title="Data Pemesan" description="Alamat dan kontak untuk keperluan pesanan.">
            <BuyerForm values={buyer} errors={errors} onChange={changeBuyer} />
          </FormSection>

          <FormSection step={5} title="Jumlah Pembayaran" description="Pilih pembayaran sekali atau bertahap.">
            <PaymentTerms value={numberOfPayment} total={total} onChange={setNumberOfPayment} />
          </FormSection>
        </div>

        <div className="lg:sticky lg:top-24">
          <OrderSummary
            data={data}
            addons={selectedAddons}
            requests={requests}
            total={total}
            numberOfPayment={numberOfPayment}
            isSubmitting={isSubmitting}
            error={submitError}
          />
        </div>
      </form>
    </div>
  );
};

export default OrderForm;
