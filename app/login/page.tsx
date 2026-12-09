"use client";

import SectionHeaders from "@/components/sectionHeaders";
import { signIn } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginInProgress, setLoginInProgress] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const searchParams = useSearchParams();
  const isJustRegistered = searchParams.get("registered") === "true";
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  async function handleFormSubmit(ev: FormEvent) {
    ev.preventDefault();
    setLoginInProgress(true);
    setErrorMessage("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        callbackUrl,
        redirect: false,
      });

      if (res?.error) {
        setErrorMessage("Email atau password salah. Silakan periksa kembali.");
      } else {
        window.location.replace(callbackUrl);
      }
    } catch {
      setErrorMessage("Terjadi kesalahan saat login. Silakan coba lagi.");
    } finally {
      setLoginInProgress(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
      <div className="text-center mb-6">
        <SectionHeaders mainHeader="Login" subHeader="Welcome Back" />
        <p className="text-sm text-gray-500 mt-2">
          Masuk ke akun Elavor Anda untuk melanjutkan
        </p>
      </div>

      {isJustRegistered && !errorMessage && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm text-center">
          Registrasi berhasil! Silakan login dengan akun Anda.
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm text-center">
          {errorMessage}
        </div>
      )}

      <form className="space-y-4" onSubmit={handleFormSubmit}>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            className="w-full hover:border-fourth focus:outline-none"
            type="email"
            name="email"
            placeholder="nama@email.com"
            value={email}
            required
            disabled={loginInProgress}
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
              name="password"
              placeholder="Masukkan password"
              value={password}
              required
              disabled={loginInProgress}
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
          disabled={loginInProgress}
          type="submit"
          className="w-full bg-primary text-white font-medium py-2.5 rounded-xl hover:bg-fourth hover:text-second transition disabled:opacity-50"
        >
          {loginInProgress ? "Memproses..." : "Login"}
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
          disabled={loginInProgress}
          onClick={() => signIn("google", { callbackUrl })}
          className="w-full flex items-center gap-3 justify-center border border-gray-300 bg-white text-gray-700 font-medium py-2.5 rounded-xl hover:bg-gray-50 transition"
        >
          <Image src="/google.png" alt="Google" width={20} height={20} />
          Login with Google
        </button>

        <div className="text-center pt-4 text-sm text-gray-500 border-t border-gray-100">
          Belum punya akun?{" "}
          <Link href="/register" className="text-primary font-medium hover:underline">
            Daftar di sini
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="my-10 px-4">
      <Suspense fallback={<div className="text-center py-10">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
