"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { CartLineItem } from "./CartLineItem";
import { FREE_SHIPPING_FROM } from "@/lib/checkout";
import { formatPrice, formatPriceShort } from "@/lib/format";
import { buttonClass } from "@/components/ui/ButtonLink";

export function CartPageView() {
  const { lines, count, subtotal, hydrated, clear } = useCart();
  const missing = Math.max(0, FREE_SHIPPING_FROM - subtotal);

  return (
    <div className="mx-auto max-w-[1680px] px-4 pt-10 sm:px-6 md:pt-14 lg:px-10">
      <div className="flex items-end justify-between border-b border-line pb-6">
        <h1 className="display text-[64px] sm:text-8xl lg:text-[140px]">Carrito</h1>
        <p className="meta pb-2 text-smoke">
          <span className="font-mono text-[28px] text-bone tabular-nums">{hydrated ? String(count).padStart(2, "0") : "00"}</span> piezas
        </p>
      </div>

      {!hydrated ? (
        <div className="mt-10 h-40 animate-pulse bg-coal" aria-busy="true" />
      ) : lines.length === 0 ? (
        <div className="flex flex-col items-start gap-6 py-20">
          <p className="display text-6xl md:text-8xl">Tu carrito está vacío.</p>
          <p className="max-w-md text-smoke">Todavía no agregas nada. Los drops de esta semana se están moviendo rápido.</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/shop" className={buttonClass("solid")}>Continue shopping</Link>
            <Link href="/novedades" className={buttonClass("outline")}>Ver novedades</Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ul className="divide-y divide-line border-b border-line">
              {lines.map((l) => <CartLineItem key={l.key} line={l} />)}
            </ul>
            <div className="mt-4 flex justify-between">
              <Link href="/shop" className="meta link-underline text-bone">← Continue shopping</Link>
              <button type="button" onClick={clear} className="meta link-underline text-smoke hover:text-danger">Vaciar carrito</button>
            </div>
          </div>
          <aside className="lg:col-span-4">
            <div className="border border-line p-6 lg:sticky lg:top-24">
              <p className="display text-4xl">Resumen</p>
              <dl className="mt-6 space-y-2 text-[15px]">
                <div className="flex justify-between"><dt className="text-smoke">Subtotal ({count})</dt><dd className="font-mono tabular-nums" data-testid="cart-subtotal">{formatPriceShort(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-smoke">Envío</dt><dd className="meta text-smoke">{missing === 0 ? <span className="text-lime">Estándar gratis</span> : "Se calcula en checkout"}</dd></div>
                <div className="flex justify-between border-t border-line pt-3 text-lg">
                  <dt className="font-medium">Total</dt>
                  <dd className="font-mono tabular-nums" data-testid="cart-total">{formatPrice(subtotal)}</dd>
                </div>
              </dl>
              {missing > 0 && <p className="meta mt-4 text-smoke">Agrega {formatPriceShort(missing)} más para envío gratis.</p>}
              <Link href="/checkout" className={buttonClass("solid", "mt-6 w-full")}>Checkout</Link>
              <Link href="/shop" className={buttonClass("outline", "mt-2 w-full")}>Continue shopping</Link>
              <p className="mt-5 text-[13px] leading-relaxed text-smoke">Los impuestos están incluidos en el precio. Tienda de demostración: no se realizará ningún cobro.</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
