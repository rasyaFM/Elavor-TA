"use client";

import SectionHeaders from "@/components/sectionHeaders";
import { signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  async function handleFormSubmit(ev: FormEvent) {
    ev.preventDefault();
    setCreatingUser(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        body: JSON.stringify({ email, name, password }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await response.json();

      if (response.ok) {
        router.push("/login?registered=true");
      } else {
        setErrorMessage(data?.message || "Gagal membuat akun. Silakan coba lagi.");
      }
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan. Periksa koneksi Anda.");
    } finally {
      setCreatingUser(false);
    }
  }

  return (
    <section className="my-10 px-4">
      <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center mb-6">
          <SectionHeaders mainHeader="Register" subHeader="Join Elavor" />
          <p className="text-sm text-gray-500 mt-2">
            Buat akun untuk memesan atau mengelola layanan Event Organizer
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm text-center">
            {errorMessage}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleFormSubmit}>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Nama Lengkap
            </label>
            <input
              className="w-full hover:border-fourth focus:outline-none"
              type="text"
              placeholder="Masukkan nama lengkap"
              value={name}
              required
              disabled={creatingUser}
              onChange={(ev) => setName(ev.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              className="w-full hover:border-fourth focus:outline-none"
              type="email"
              placeholder="nama@email.com"
              value={email}
              required
              disabled={creatingUser}
              onChange={(ev) => setEmail(ev.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                className="w-full hover:border-fourth focus:outline-none pr-16"
                type={showPassword ? "text" : "password"}
                placeholder="Minimal 6 karakter"
                minLength={6}
                value={password}
                required
                disabled={creatingUser}
                onChange={(ev) => setPassword(ev.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-800 border-0 bg-transparent p-0 w-auto"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            className="w-full bg-primary text-white font-medium py-2.5 rounded-xl hover:bg-fourth hover:text-second transition disabled:opacity-50"
            type="submit"
            disabled={creatingUser}
          >
            {creatingUser ? "Mendaftarkan..." : "Daftar Sekarang"}
          </button>

          <div className="relative my-5 flex items-center justify-center">
            <span className="border-t border-gray-200 w-full"></span>
            <span className="bg-white px-3 text-xs text-gray-400 uppercase">
              atau
            </span>
            <span className="border-t border-gray-200 w-full"></span>
          </div>

          <button
            type="button"
            disabled={creatingUser}
            onClick={() => signIn("google", { callbackUrl: "/" })}
            className="w-full flex items-center gap-3 justify-center border border-gray-300 bg-white text-gray-700 font-medium py-2.5 rounded-xl hover:bg-gray-50 transition"
          >
            <Image src="/google.png" alt="Google" width={20} height={20} />
            Continue with Google
          </button>

          <div className="text-center pt-4 text-sm text-gray-500 border-t border-gray-100">
            Sudah punya akun?{" "}
            <Link className="text-primary font-medium hover:underline" href="/login">
              Login di sini
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
}
