import PackageCard from "@/components/ui/package-card";
import React from "react";

type TProps = {
  data: any;
};

// Grid responsif: 1 kolom (HP) → 2 (tablet) → 3 (laptop) → 4 (layar lebar)
export default function CardPack(props: TProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {props.data.map((value: any) => (
        <PackageCard key={value._id} data={value} />
      ))}
    </div>
  );
}
