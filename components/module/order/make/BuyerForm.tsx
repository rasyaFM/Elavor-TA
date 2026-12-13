import FormField from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import React from "react";
import type { TBuyer, TBuyerErrors } from "./types";

type TProps = {
  values: TBuyer;
  errors: TBuyerErrors;
  onChange: (field: keyof TBuyer, value: string) => void;
};

// Data pemesan. Field kosong otomatis terisi dari profil akun bila tersedia.
export default function BuyerForm({ values, errors, onChange }: Readonly<TProps>) {
  const field = (id: keyof TBuyer, label: string, extra?: React.ComponentProps<typeof Input>) => (
    <FormField label={label} htmlFor={id} error={errors[id]}>
      <Input
        id={id}
        name={id}
        value={values[id]}
        onChange={(e) => onChange(id, e.target.value)}
        aria-invalid={!!errors[id]}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        {...extra}
      />
    </FormField>
  );

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">{field("address", "Alamat lengkap", { autoComplete: "street-address" })}</div>
      {field("phone", "No. telepon", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "08xxxxxxxxxx" })}
      {field("postalCode", "Kode pos", { inputMode: "numeric", autoComplete: "postal-code" })}
      {field("city", "Kota", { autoComplete: "address-level2" })}
      {field("country", "Negara", { autoComplete: "country-name" })}
    </div>
  );
}
