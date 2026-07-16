import React from "react";
import { cn } from "@/lib/utils";

export default function BrandLogo({ className, showText = true, size = "md" }) {
  const box = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const letter = size === "sm" ? "text-base" : "text-lg";
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className={cn("rounded-xl bg-primary flex items-center justify-center shadow-sm shrink-0", box)}>
        <span className={cn("font-heading font-extrabold text-brand leading-none", letter)}>M</span>
      </div>
      {showText && (
        <div className="leading-none">
          <p className="font-heading font-extrabold text-sm tracking-tight text-foreground">MUNDO</p>
          <p className="font-heading font-extrabold text-[10px] tracking-[0.18em] text-brand mt-0.5">GRÁFICO</p>
        </div>
      )}
    </div>
  );
}