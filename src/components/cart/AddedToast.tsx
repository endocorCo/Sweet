"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCart } from "./CartProvider";
import { cx, formatPriceShort } from "@/lib/format";

/** Confirmación al agregar un producto. Aparece abajo a la izquierda y se va sola. */
export function AddedToast() {
  const { toast, dismissToast, openCart, isOpen } = useCart();
  const visible = Boolean(toast) && !isOpen;
  return (
    <div
      aria-live="polite"
      className={cx(
        "fixed bottom-4 left-4 right-4 z-[55] sm:left-6 sm:right-auto sm:w-[380px] transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)]",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      {toast && (
        <div className="relative flex gap-3 border border-line-strong bg-coal p-3 pr-10 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)]" role="status">
          <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden bg-ink">
            <Image src={toast.line.image} alt="" fill sizes="56px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="meta flex items-center gap-2 text-lime">
              <span className="h-1.5 w-1.5 bg-lime" /> Agregado al carrito
            </p>
            <p className="mt-1 truncate text-[14px] font-medium">{toast.line.name}</p>
            <p className="meta mt-0.5 text-smoke">
              {[toast.line.size && `Talla ${toast.line.size}`, `${toast.quantity} × ${formatPriceShort(toast.line.unitPrice)}`].filter(Boolean).join(" · ")}
            </p>
            <button type="button" onClick={openCart} className="meta link-underline mt-2 text-bone">
              Ver carrito
            </button>
          </div>
          <button type="button" onClick={dismissToast} aria-label="Cerrar aviso" className="absolute right-2 top-2 grid h-7 w-7 place-items-center text-smoke hover:text-bone">
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>
      )}
    </div>
  );
}
