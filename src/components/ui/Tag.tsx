import type { ProductTag } from "@/types";
import { cx } from "@/lib/format";

const styles: Record<ProductTag, string> = {
  NEW: "bg-bone text-ink",
  EXCLUSIVE: "bg-mafia text-bone",
  "BEST SELLER": "bg-ink text-lime ring-1 ring-inset ring-lime/40",
};

const labels: Record<ProductTag, string> = {
  NEW: "Nuevo",
  EXCLUSIVE: "Exclusivo",
  "BEST SELLER": "Más vendido",
};

export function Tag({ tag, className }: { tag: ProductTag; className?: string }) {
  return <span className={cx("meta inline-block px-2 py-1 leading-none", styles[tag], className)}>{labels[tag]}</span>;
}
