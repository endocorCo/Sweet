"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CartLine } from "@/types";
import { SHIPPING_METHODS } from "@/lib/checkout";
import { formatPrice, formatPriceShort } from "@/lib/format";
import { buttonClass } from "@/components/ui/ButtonLink";
import { Monogram } from "@/components/brand/Logo";
import { LAST_ORDER_KEY } from "./CheckoutView";
import { useCart } from "@/components/cart/CartProvider";
import { PAYMENTS_LIVE } from "@/lib/payments";

type PayStatus = "demo" | "approved" | "pending" | "failed";

type Order = {
  id: string;
  createdAt: string;
  customer: { fullName: string; email: string; city: string; state: string };
  lines: CartLine[];
  shippingMethod: string;
  totals: { subtotal: number; shipping: number; total: number };
};

export function OrderConfirmation() {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [pay, setPay] = useState<PayStatus>("demo");
  const { clear, hydrated } = useCart();

  useEffect(() => {
    if (!PAYMENTS_LIVE) return;
    const q = new URLSearchParams(window.location.search);
    const st = q.get("collection_status") ?? q.get("status");
    setPay(st === "approved" ? "approved" : st === "pending" || st === "in_process" ? "pending" : "failed");
  }, []);

  const cleared = useRef(false);
  useEffect(() => {
    if (cleared.current || !hydrated || (pay !== "approved" && pay !== "pending")) return;
    cleared.current = true;
    clear();
  }, [hydrated, pay, clear]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAST_ORDER_KEY);
      setOrder(raw ? (JSON.parse(raw) as Order) : null);
    } catch {
      setOrder(null);
    }
  }, []);

  if (order === undefined) return <div className="mx-auto mt-14 h-80 max-w-3xl animate-pulse bg-coal" aria-busy="true" />;

  if (!order) {
    return (
      <div className="mx-auto flex max-w-[1680px] flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-10">
        <p className="display text-6xl md:text-8xl">No hay pedidos recientes.</p>
        <Link href="/shop" className={buttonClass("solid")}>Ir a la tienda</Link>
      </div>
    );
  }

  const method = SHIPPING_METHODS.find((m) => m.id === order.shippingMethod);
  const first = order.customer.fullName.split(" ")[0];

  if (pay === "failed") {
    return (
      <div className="mx-auto flex max-w-[1680px] flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-10">
        <p className="meta text-danger">Pago no completado</p>
        <p className="display text-6xl md:text-8xl">No se hizo el cobro.</p>
        <p className="max-w-md text-smoke">El pago se canceló o fue rechazado. Tu carrito sigue guardado: puedes intentarlo de nuevo con otro método.</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/checkout" className={buttonClass("solid")}>Intentar de nuevo</Link>
          <Link href="/cart" className={buttonClass("outline")}>Ver carrito</Link>
        </div>
      </div>
    );
  }

  const copy = {
    demo: {
      kicker: "Pedido de demostración registrado",
      body: <>Tu pedido <span className="font-mono text-bone">{order.id}</span> quedó registrado en modo demostración.<strong className="text-bone"> No se realizó ningún cobro</strong> y no se enviará ningún producto.</>,
      state: "Demo · Sin pago",
      totalLabel: "Total (no cobrado)",
    },
    approved: {
      kicker: "Pago aprobado",
      body: <>Recibimos tu pago del pedido <span className="font-mono text-bone">{order.id}</span>. Te escribimos por WhatsApp o correo para coordinar el envío.</>,
      state: "Pagado",
      totalLabel: "Total pagado",
    },
    pending: {
      kicker: "Pago pendiente",
      body: <>Tu pedido <span className="font-mono text-bone">{order.id}</span> está apartado. Si elegiste efectivo en OXXO, paga con la referencia que te dio Mercado Pago; en cuanto se acredite te avisamos.</>,
      state: "Esperando pago",
      totalLabel: "Total por pagar",
    },
  }[pay];

  return (
    <div className="mx-auto max-w-[1680px] px-4 pt-10 sm:px-6 md:pt-16 lg:px-10">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Monogram className="h-12 w-auto text-bone" />
          <p className="meta mt-10 text-lime">{copy.kicker}</p>
          <h1 className="display mt-3 text-[64px] leading-[0.85] sm:text-8xl lg:text-[132px]">Gracias,<br />{first}.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-bone/80">
            {copy.body}
          </p>
          <dl className="meta mt-10 grid max-w-xl grid-cols-2 gap-6 border-t border-line pt-6 text-smoke">
            <div><dt>Correo</dt><dd className="mt-1 normal-case tracking-normal text-bone">{order.customer.email}</dd></div>
            <div><dt>Destino</dt><dd className="mt-1 text-bone">{order.customer.city}, {order.customer.state}</dd></div>
            <div><dt>Envío</dt><dd className="mt-1 text-bone">{method?.label} · {method?.eta}</dd></div>
            <div><dt>Estado</dt><dd className="mt-1 text-bone">{copy.state}</dd></div>
          </dl>
          <div className="mt-10 flex flex-wrap gap-2">
            <Link href="/shop" className={buttonClass("solid")}>Seguir comprando</Link>
            <Link href="/novedades" className={buttonClass("outline")}>Ver novedades</Link>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-line">
            <p className="display border-b border-line px-5 py-4 text-3xl">Tu pedido</p>
            <ul className="divide-y divide-line px-5">
              {order.lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-4">
                  <div className="relative aspect-[4/5] w-14 shrink-0 bg-coal">
                    <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px]">{l.name}</p>
                    <p className="meta text-smoke">{[l.size && `Talla ${l.size}`, `Cant. ${l.quantity}`].filter(Boolean).join(" · ")}</p>
                  </div>
                  <p className="font-mono text-[13px] tabular-nums">{formatPriceShort(l.unitPrice * l.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line px-5 py-5 text-[15px]">
              <div className="flex justify-between"><dt className="text-smoke">Subtotal</dt><dd className="font-mono">{formatPriceShort(order.totals.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-smoke">Envío</dt><dd className="font-mono">{order.totals.shipping === 0 ? "Gratis" : formatPriceShort(order.totals.shipping)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg"><dt>{copy.totalLabel}</dt><dd className="font-mono">{formatPrice(order.totals.total)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
