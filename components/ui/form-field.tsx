import { cn } from "@/lib/utils";
import React from "react";

type TProps = {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
};

// Label + kontrol + pesan error/hint. Hubungkan dengan aria-describedby={`${htmlFor}-error`} pada input.
export default function FormField({ label, htmlFor, error, hint, className, children }: Readonly<TProps>) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink/60">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
