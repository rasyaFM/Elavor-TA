import LoginForm from "@/components/module/auth/LoginForm";
import { Suspense } from "react";

export const metadata = { title: "Masuk" };

// Halaman hanya memanggil komponen (Suspense diperlukan karena form membaca query string)
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-5xl animate-pulse rounded-4xl bg-mist" />}>
      <LoginForm />
    </Suspense>
  );
}
