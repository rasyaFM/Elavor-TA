"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

type TProps = {
  role: string | null;
  userSlot: ReactNode;
};

type TNavItem = { href: string; label: string };

export default function HeaderShell({ role, userSlot }: Readonly<TProps>) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navItems: TNavItem[] = [
    { href: "/", label: "Beranda" },
    { href: "/package", label: "Paket" },
    ...(role === "admin" || role === "organizer"
      ? [{ href: "/dashboard", label: "Dashboard" }]
      : []),
  ];

  // Tutup menu mobile saat pindah halaman
  useEffect(() => setOpen(false), [pathname]);

  // Esc menutup menu + kunci scroll saat menu terbuka
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 pt-3">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between rounded-full bg-ink/95 pl-3 pr-2 text-canvas shadow-lift backdrop-blur sm:h-16 sm:pl-4 sm:pr-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2" aria-label="Elavor — Beranda">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas">
              {/* ASSET: logo header — logo versi terang/transparan, kotak 64×64px (/public/elavor.png dipakai sementara) */}
              <Image src="/elavor.png" alt="" width={24} height={24} />
            </span>
            <span className="font-display text-lg font-medium tracking-wide">Elavor</span>
          </Link>

          {/* Navigasi desktop */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition-colors",
                  isActive(item.href)
                    ? "bg-canvas/10 text-gold"
                    : "text-canvas/80 hover:text-canvas"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <div className="hidden md:block">{userSlot}</div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-canvas/10 md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Menu mobile & tablet kecil */}
        {open && (
          <div
            id="mobile-menu"
            className="mt-2 animate-fade-up rounded-3xl bg-ink p-4 text-canvas shadow-lift md:hidden"
          >
            <nav aria-label="Navigasi mobile" className="flex flex-col">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-base",
                    isActive(item.href) ? "bg-canvas/10 text-gold" : "text-canvas/90"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-3 border-t border-canvas/15 pt-3">{userSlot}</div>
          </div>
        )}
      </div>
    </header>
  );
}
