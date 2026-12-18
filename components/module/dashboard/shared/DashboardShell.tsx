"use client";

import { cn } from "@/lib/utils";
import { BadgeCheck, Boxes, ClipboardList, LayoutDashboard, ShieldAlert, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

type TNav = { href: string; label: string; Icon: React.ComponentType<{ className?: string }> };

// Dua alur dashboard:
//  - admin     : kelola organizer & klien, pantau semua produk/order, sanksi (blacklist)
//  - organizer : hanya produk dan order miliknya
const NAV: Record<"admin" | "organizer", TNav[]> = {
  admin: [
    { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
    { href: "/dashboard/organizer", label: "Organizer", Icon: BadgeCheck },
    { href: "/dashboard/user", label: "Klien", Icon: Users },
    { href: "/dashboard/package", label: "Produk", Icon: Boxes },
    { href: "/dashboard/order", label: "Order", Icon: ClipboardList },
    { href: "/dashboard/blacklist", label: "Blacklist", Icon: ShieldAlert },
  ],
  organizer: [
    { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
    { href: "/dashboard/package", label: "Produk Saya", Icon: Boxes },
    { href: "/dashboard/order", label: "Order Masuk", Icon: ClipboardList },
  ],
};

type TProps = { role: "admin" | "organizer"; name: string; children: React.ReactNode };

export default function DashboardShell({ role, name, children }: Readonly<TProps>) {
  const pathname = usePathname();
  const items = NAV[role];
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <div className="hidden rounded-3xl bg-ink p-5 text-canvas lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            {role === "admin" ? "Panel Admin" : "Panel Organizer"}
          </p>
          <p className="mt-1 truncate font-display text-lg">{name}</p>
        </div>

        <nav
          aria-label="Menu dashboard"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:mt-3 lg:flex-col lg:gap-1 lg:overflow-visible lg:rounded-3xl lg:bg-white lg:p-2 lg:pb-2 lg:shadow-soft"
        >
          {items.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium transition-colors lg:rounded-2xl",
                isActive(href)
                  ? "bg-ink text-canvas"
                  : "border border-ink/15 bg-white text-ink hover:border-ink/40 lg:border-0 lg:bg-transparent lg:hover:bg-canvas"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive(href) && "text-gold")} />
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      <section className="min-w-0 space-y-6">{children}</section>
    </div>
  );
}
