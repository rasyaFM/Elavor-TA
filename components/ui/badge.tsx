import { cn } from "@/lib/utils";
import { STATUS_LABEL, type TOrderStatus } from "@/lib/order-status";
import React from "react";

const tones = {
  neutral: "bg-mist text-ink",
  gold: "bg-gold/20 text-gold-deep",
  success: "bg-success/15 text-success",
  danger: "bg-danger/10 text-danger",
  steel: "bg-steel/15 text-steel-deep",
  dark: "bg-ink text-canvas",
} as const;

export type TBadgeTone = keyof typeof tones;

export function Badge({ tone = "neutral", className, children }: { tone?: TBadgeTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}

const statusTone: Record<string, TBadgeTone> = {
  Requested: "gold",
  Accepted: "steel",
  Paid: "success",
  Completed: "success",
  Rejected: "danger",
  Decline: "danger",
  Cancelled: "danger",
};

// Lencana status pesanan (warna & label seragam di seluruh situs)
export function OrderStatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? "neutral"}>{STATUS_LABEL[status as TOrderStatus] ?? status}</Badge>;
}
