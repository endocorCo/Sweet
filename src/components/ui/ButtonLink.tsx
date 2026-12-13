import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cx } from "@/lib/format";

type Variant = "solid" | "outline" | "green";

export const buttonClass = (variant: Variant = "solid", extra?: string) =>
  cx(
    "group/btn relative inline-flex items-center justify-between gap-6 overflow-hidden px-5 h-12 meta text-[12px] font-medium transition-colors duration-300",
    variant === "solid" && "bg-bone text-ink hover:bg-lime",
    variant === "outline" && "border border-bone/60 text-bone hover:bg-bone hover:text-ink",
    variant === "green" && "bg-mafia text-bone hover:bg-lime hover:text-ink",
    extra,
  );

export function ButtonLink({
  href,
  children,
  variant = "solid",
  className,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link href={href} className={buttonClass(variant, className)}>
      <span>{children}</span>
      <ArrowUpRight size={16} strokeWidth={1.6} className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
    </Link>
  );
}
