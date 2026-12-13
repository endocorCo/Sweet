"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, X } from "lucide-react";
import { Monogram } from "@/components/brand/Logo";
import { cx } from "@/lib/format";
import { categories } from "@/data/categories";
import { NAV_LINKS, isActive } from "./nav";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menú"
      aria-hidden={!open}
      className={cx(
        "fixed inset-0 z-[70] flex flex-col bg-ink transition-[opacity,visibility] duration-300 lg:hidden",
        open ? "visible opacity-100" : "invisible opacity-0",
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6">
        <Monogram className="h-7 w-auto text-bone" />
        <button type="button" onClick={onClose} aria-label="Cerrar menú" className="-mr-2 grid h-10 w-10 place-items-center">
          <X size={22} strokeWidth={1.5} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-6" aria-label="Menú móvil">
        <ul>
          {NAV_LINKS.map((l, i) => (
            <li
              key={l.href}
              className={cx("border-b border-line transition-[opacity,transform] duration-500", open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")}
              style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
            >
              <Link href={l.href} onClick={onClose} className="flex items-baseline justify-between py-3">
                <span className={cx("display text-[52px] sm:text-6xl", isActive(pathname, l.href) ? "text-lime" : "text-bone")}>{l.label}</span>
                <span className="meta text-smoke">{String(i + 1).padStart(2, "0")}</span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="meta mt-8 text-smoke">Más categorías</p>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {categories.filter((c) => !["sneakers", "streetwear", "accesorios"].includes(c.slug)).map((c) => (
            <li key={c.slug}>
              <Link href={`/shop/${c.slug}`} onClick={onClose} className="flex items-center justify-between border border-line px-3 py-3 text-[14px]">
                {c.name} <ArrowUpRight size={15} strokeWidth={1.5} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="meta flex justify-between border-t border-line px-4 py-4 text-smoke sm:px-6">
        <span>MX · MXN</span>
        <Link href="/info/envios-y-devoluciones" onClick={onClose}>Envíos y devoluciones</Link>
      </div>
    </div>
  );
}
