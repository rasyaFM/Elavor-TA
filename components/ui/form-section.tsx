import React from "react";

type TProps = {
  step: number;
  title: string;
  description?: string;
  children: React.ReactNode;
};

// Kartu section bernomor untuk formulir panjang
export default function FormSection({ step, title, description, children }: Readonly<TProps>) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-7">
      <header className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-semibold text-ink"
        >
          {step}
        </span>
        <div>
          <h2 className="font-display text-lg font-medium leading-8 text-ink">{title}</h2>
          {description && <p className="text-sm text-ink/60">{description}</p>}
        </div>
      </header>
      <div className="mt-5">{children}</div>
    </section>
  );
}
