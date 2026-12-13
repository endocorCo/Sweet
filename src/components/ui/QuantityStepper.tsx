"use client";

import { Minus, Plus } from "lucide-react";
import { cx } from "@/lib/format";

type Props = {
  value: number;
  min?: number;
  max: number;
  onChange: (n: number) => void;
  size?: "sm" | "md";
  label?: string;
};

export function QuantityStepper({ value, min = 1, max, onChange, size = "md", label = "Cantidad" }: Props) {
  const h = size === "sm" ? "h-8" : "h-12";
  const w = size === "sm" ? "w-8" : "w-12";
  return (
    <div className={cx("inline-flex items-stretch border border-line-strong", h)} role="group" aria-label={label}>
      <button
        type="button"
        className={cx(w, "grid place-items-center transition-colors hover:bg-bone/10 disabled:opacity-30 disabled:hover:bg-transparent")}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Disminuir cantidad"
      >
        <Minus size={size === "sm" ? 13 : 15} strokeWidth={1.6} />
      </button>
      <output className={cx("grid min-w-9 place-items-center px-1 font-mono tabular-nums", size === "sm" ? "text-[12px]" : "text-sm")} aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className={cx(w, "grid place-items-center transition-colors hover:bg-bone/10 disabled:opacity-30 disabled:hover:bg-transparent")}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Aumentar cantidad"
      >
        <Plus size={size === "sm" ? 13 : 15} strokeWidth={1.6} />
      </button>
    </div>
  );
}
