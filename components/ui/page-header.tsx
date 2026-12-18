import React from "react";

type TProps = { title: string; description?: string; actions?: React.ReactNode };

export default function PageHeader({ title, description, actions }: Readonly<TProps>) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-light sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-ink/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
