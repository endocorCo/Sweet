"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useCart } from "./CartProvider";
import { CartLineItem } from "./CartLineItem";
import { FREE_SHIPPING_FROM } from "@/lib/checkout";
import { cx, formatPrice, formatPriceShort } from "@/lib/format";
import { buttonClass } from "@/components/ui/ButtonLink";

export function CartDrawer() {
  const { isOpen, closeCart, lines, count, subtotal, hydrated } = useCart();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  // Cierra al navegar
  useEffect(() => {
    closeCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Esc + bloqueo de scroll + foco
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, closeCart]);

  const missing = Math.max(0, FREE_SHIPPING_FROM - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_FROM) * 100);

  return (
    <div className={cx("fixed inset-0 z-[60]", isOpen ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!isOpen}>
      <button
        type="button"
        aria-label="Cerrar carrito"
        tabIndex={isOpen ? 0 : -1}
        onClick={closeCart}
        className={cx("absolute inset-0 bg-ink/70 backdrop-blur-[2px] transition-opacity duration-500", isOpen ? "opacity-100" : "opacity-0")}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Carrito de compras"
        tabIndex={-1}
        className={cx(
          "absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col border-l border-line bg-ink outline-none transition-transform duration-500 ease-[var(--ease-out-expo)]",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <h2 className="display text-4xl">
            Carrito <span className="font-mono text-base font-normal tabular-nums text-smoke align-top">({count})</span>
          </h2>
          <button type="button" onClick={closeCart} aria-label="Cerrar" className="grid h-10 w-10 place-items-center transition-colors hover:bg-bone hover:text-ink">
            <X size={20} strokeWidth={1.5} />
          </button>
        </header>

        {hydrated && lines.length > 0 && (
          <div className="border-b border-line px-5 py-3 sm:px-6">
            <p className="meta text-smoke">
              {missing > 0 ? (
                <>Te faltan <span className="text-bone">{formatPriceShort(missing)}</span> para envío gratis</>
              ) : (
                <span className="text-lime">Tu pedido tiene envío estándar gratis</span>
              )}
            </p>
            <div className="mt-2 h-[2px] bg-line">
              <div className="h-full bg-lime transition-[width] duration-700" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 sm:px-6">
          {!hydrated ? (
            <div className="space-y-4 py-6" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="aspect-[4/5] w-20 animate-pulse bg-coal" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 w-1/3 animate-pulse bg-coal" />
                    <div className="h-4 w-2/3 animate-pulse bg-coal" />
                  </div>
                </div>
              ))}
            </div>
          ) : lines.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center gap-6 py-16">
              <p className="display text-6xl leading-[0.85] text-bone/90">Tu carrito<br />está vacío.</p>
              <p className="max-w-xs text-[15px] text-smoke">Lo bueno se agota rápido. Empieza por lo más nuevo del catálogo.</p>
              <div className="flex flex-wrap gap-2">
                <Link href="/shop?sort=newest" className={buttonClass("solid")} onClick={closeCart}>Ver novedades</Link>
                <Link href="/shop/sneakers" className={buttonClass("outline")} onClick={closeCart}>Sneakers</Link>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {lines.map((l) => (
                <CartLineItem key={l.key} line={l} onNavigate={closeCart} compact />
              ))}
            </ul>
          )}
        </div>

        {hydrated && lines.length > 0 && (
          <footer className="border-t border-line px-5 pb-5 pt-4 sm:px-6">
            <dl className="space-y-1.5 text-[14px]">
              <div className="flex justify-between"><dt className="text-smoke">Subtotal</dt><dd className="font-mono tabular-nums">{formatPriceShort(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-smoke">Envío</dt><dd className="meta text-smoke">Se calcula en checkout</dd></div>
              <div className="flex justify-between border-t border-line pt-2.5 text-base">
                <dt className="font-medium">Total</dt>
                <dd className="font-mono tabular-nums" data-testid="drawer-total">{formatPrice(subtotal)}</dd>
              </div>
            </dl>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={closeCart} className={buttonClass("outline", "justify-center gap-2 px-3 text-[11px] sm:text-[12px]")}>Continue shopping</button>
              <Link href="/checkout" className={buttonClass("solid", "justify-center gap-2 px-3 text-[11px] sm:text-[12px]")}>Checkout</Link>
            </div>
            <Link href="/cart" className="meta link-underline mt-3 inline-block text-smoke hover:text-bone">Ver carrito completo</Link>
          </footer>
        )}
      </div>
    </div>
  );
}
