"use client";

import Image from "next/image";
import Link from "next/link";
import type { CartLine } from "@/types";
import { formatPriceShort } from "@/lib/format";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useCart } from "./CartProvider";

export function CartLineItem({ line, onNavigate, compact }: { line: CartLine; onNavigate?: () => void; compact?: boolean }) {
  const { updateQuantity, removeItem } = useCart();
  return (
    <li className="flex gap-4 py-5" data-testid="cart-line">
      <Link href={`/product/${line.slug}`} onClick={onNavigate} className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-coal sm:w-24">
        <Image src={line.image} alt={line.name} fill sizes="96px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="meta text-smoke">{line.brand}</p>
            <Link href={`/product/${line.slug}`} onClick={onNavigate} className="mt-0.5 block text-[15px] font-medium leading-snug hover:underline">
              {line.name}
            </Link>
          </div>
          <p className="shrink-0 font-mono text-[13px] tabular-nums" data-testid="line-total">
            {formatPriceShort(line.unitPrice * line.quantity)}
          </p>
        </div>
        <dl className="meta mt-2 flex flex-wrap gap-x-4 gap-y-1 text-smoke">
          {line.size && (
            <div className="flex gap-1"><dt>Talla</dt><dd className="text-bone">{line.size}</dd></div>
          )}
          {line.color && (
            <div className="flex gap-1"><dt>Color</dt><dd className="text-bone">{line.color}</dd></div>
          )}
          <div className="flex gap-1"><dt>{compact ? "c/u" : "Unitario"}</dt><dd className="text-bone">{formatPriceShort(line.unitPrice)}</dd></div>
        </dl>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <QuantityStepper
            size="sm"
            value={line.quantity}
            min={1}
            max={line.maxQuantity}
            onChange={(n) => updateQuantity(line.key, n)}
            label={`Cantidad de ${line.name}`}
          />
          <button type="button" onClick={() => removeItem(line.key)} className="meta link-underline text-smoke hover:text-bone">
            Eliminar
          </button>
        </div>
        {line.quantity >= line.maxQuantity && <p className="meta mt-2 text-lime">Máximo disponible</p>}
      </div>
    </li>
  );
}
