"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { products } from "@/data/products";
import { matchesQuery } from "@/lib/catalog";
import { cx, formatPriceShort } from "@/lib/format";

const SUGGESTIONS = ["Jordan", "Pokémon", "Sudadera", "Dunk", "Be@rbrick", "New Era", "SWEET MAFIA"];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const results = useMemo(() => (q.trim().length > 1 ? products.filter((p) => matchesQuery(p, q)) : []), [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    onClose();
    router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className={cx("fixed inset-0 z-[65]", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Cerrar búsqueda"
        onClick={onClose}
        className={cx("absolute inset-0 bg-ink/75 backdrop-blur-sm transition-opacity duration-300", open ? "opacity-100" : "opacity-0")}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar productos"
        className={cx(
          "relative max-h-[88svh] overflow-y-auto border-b border-line bg-ink transition-transform duration-500 ease-[var(--ease-out-expo)]",
          open ? "translate-y-0" : "-translate-y-full",
        )}
      >
        <div className="mx-auto max-w-[1680px] px-4 pb-8 pt-4 sm:px-6 lg:px-10">
          <form onSubmit={submit} className="flex items-center gap-3 border-b border-bone/40 pb-3" role="search">
            <Search size={22} strokeWidth={1.4} className="shrink-0 text-smoke" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Busca por producto, marca o categoría"
              className="display-md min-w-0 flex-1 bg-transparent text-3xl outline-none placeholder:text-bone/25 sm:text-5xl"
              aria-label="Buscar"
              data-testid="search-input"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} className="meta text-smoke hover:text-bone">
                Borrar
              </button>
            )}
            <button type="button" onClick={onClose} aria-label="Cerrar búsqueda" className="grid h-10 w-10 shrink-0 place-items-center hover:bg-bone hover:text-ink">
              <X size={20} strokeWidth={1.5} />
            </button>
          </form>

          {q.trim().length <= 1 ? (
            <div className="mt-6">
              <p className="meta text-smoke">Búsquedas populares</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => setQ(s)} className="border border-line px-3 py-2 text-[14px] transition-colors hover:border-bone">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="mt-8">
              <p className="display-md text-2xl">Sin resultados para “{q}”.</p>
              <p className="mt-2 text-smoke">Prueba con una marca como Nike, Jordan o New Era.</p>
            </div>
          ) : (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="meta text-smoke">{results.length} {results.length === 1 ? "resultado" : "resultados"}</p>
                <button type="button" onClick={submit} className="meta link-underline flex items-center gap-2 text-bone">
                  Ver todos <ArrowRight size={13} />
                </button>
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
                {results.slice(0, 6).map((p) => (
                  <li key={p.id}>
                    <Link href={`/product/${p.slug}`} onClick={onClose} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden bg-coal">
                        <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="200px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <p className="meta mt-2 text-smoke">{p.brand}</p>
                      <p className="truncate text-[14px]">{p.shortName ?? p.name}</p>
                      <p className="font-mono text-[12px] text-smoke">{formatPriceShort(p.price)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
