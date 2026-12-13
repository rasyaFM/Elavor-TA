import { cn } from "@/lib/utils";

type TProps = {
  subHeader?: string;
  mainHeader?: string;
  /** "light" = di atas background terang, "dark" = di atas section ink */
  tone?: "light" | "dark";
  align?: "center" | "left";
  className?: string;
};

// Judul section yang dipakai di seluruh situs.
export default function SectionHeaders({
  subHeader,
  mainHeader,
  tone = "light",
  align = "center",
  className,
}: Readonly<TProps>) {
  const dark = tone === "dark";
  return (
    <div className={cn(align === "center" ? "text-center" : "text-left", className)}>
      {subHeader && (
        <p
          className={cn(
            "text-xs font-semibold uppercase tracking-[0.2em]",
            dark ? "text-gold" : "text-steel-deep"
          )}
        >
          {subHeader}
        </p>
      )}
      {mainHeader && (
        <h2
          className={cn(
            "mt-2 font-display text-3xl font-light leading-tight sm:text-4xl lg:text-5xl",
            dark ? "text-canvas" : "text-ink"
          )}
        >
          {mainHeader}
        </h2>
      )}
    </div>
  );
}
