import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

const protectedPrefixes = ["/dashboard", "/make-order", "/order", "/profile"];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const pathname = nextUrl.pathname;

  const isProtected = protectedPrefixes.some((prefix) =>
    pathname.startsWith(prefix)
  );
  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Halaman /login dan /register TIDAK lagi dialihkan otomatis saat sudah login: komponen
  // formnya menampilkan "Anda sudah masuk" beserta tombol Keluar (lihat AlreadySignedIn).
  // Sebelumnya pengalihan diam-diam ke /dashboard membuat pengguna terjebak bila sesi lama masih ada.

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|mp4)$).*)",
  ],
};
