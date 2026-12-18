"use client";

import { signIn } from "next-auth/react";
import Image from "next/image";
import React from "react";

export default function GoogleButton({ callbackUrl, label }: Readonly<{ callbackUrl: string; label: string }>) {
  return (
    <button
      type="button"
      onClick={() => signIn("google", { callbackUrl })}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-ink/20 bg-white text-sm font-semibold hover:bg-canvas"
    >
      {/* ASSET: ikon Google — /public/google.png sudah ada (24×24px) */}
      <Image src="/google.png" alt="" width={20} height={20} />
      {label}
    </button>
  );
}
