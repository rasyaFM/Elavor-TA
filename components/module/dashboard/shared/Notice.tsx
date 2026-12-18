import { cn } from "@/lib/utils";
import React from "react";

export type TNotice = { type: "ok" | "error"; text: string } | null;

export default function Notice({ notice }: Readonly<{ notice: TNotice }>) {
  if (!notice) return null;
  return (
    <p
      role={notice.type === "error" ? "alert" : "status"}
      className={cn(
        "rounded-2xl px-4 py-3 text-sm font-medium",
        notice.type === "error" ? "bg-danger/10 text-danger" : "bg-success/15 text-success"
      )}
    >
      {notice.text}
    </p>
  );
}
