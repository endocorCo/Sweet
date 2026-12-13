"use client";

import { useMemo, useState } from "react";
import { Check, Truck, RotateCcw, ShieldCheck, MessageCircle } from "lucide-react";
import type { Product } from "@/types";
import { AVAILABILITY_LABEL, availability, totalStock } from "@/lib/catalog";
import { FREE_SHIPPING_FROM } from "@/lib/checkout";
import { cx, formatPrice, formatPriceShort } from "@/lib/format";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useCart } from "@/components/cart/CartProvider";
import { whatsappLink } from "@/lib/contact";

export function ProductPurchase({ product }: { product: Product }) {
  const { addItem, lines } = useCart();
  const [color, setColor] = useState(product.colors?.[0]?.name);
  const [size, setSize] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const status = availability(product);
  const needsSize = Boolean(product.sizes?.length);
  const selectedSize = product.sizes?.find((s) => s.label === size);
  const stockForSelection = needsSize ? (selectedSize?.stock ?? 0) : totalStock(product);

  const inCart = useMemo(
    () => lines.filter((l) => l.productId === product.id && l.size === size && l.color === color).reduce((n, l) => n + l.quantity, 0),
    [lines, product.id, size, color],
  );
  const remaining = Math.max(0, stockForSelection - inCart);
  const maxQty = Math.max(1, Math.min(remaining, 10));

  const handleAdd = () => {
    setError(null);
    if (status === "sold_out") return;
    if (needsSize && !size) {
      setError("Selecciona una talla para continuar.");
      return;
    }
    if (remaining === 0) {
      setError("Ya tienes en tu carrito todas las piezas disponibles de esta talla.");
      return;
    }
    const added = addItem({
      productId: product.id,
      slug: product.slug,
      name: product.shortName ?? product.name,
      brand: product.brand,
      image: product.images[0].src,
      unitPrice: product.price,
      size,
      color,
      quantity: Math.min(qty, remaining),
      maxQuantity: stockForSelection,
    });
    if (added > 0) {
      setQty(1);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  return (
    <div className="flex flex-col gap-7">
      {/* Precio + disponibilidad */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-y border-line py-4">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-2xl tabular-nums md:text-[28px]">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="font-mono text-sm text-smoke line-through tabular-nums">{formatPriceShort(product.compareAtPrice)}</span>
          )}
        </div>
        <span
          className={cx(
            "meta inline-flex items-center gap-2",
            status === "in_stock" && "text-bone",
            status === "low_stock" && "text-lime",
            status === "sold_out" && "text-danger",
          )}
        >
          <span className={cx("h-1.5 w-1.5", status === "sold_out" ? "bg-danger" : status === "low_stock" ? "bg-lime animate-pulse" : "bg-mafia")} />
          {AVAILABILITY_LABEL[status]}
        </span>
      </div>

      {/* Color */}
      {product.colors && (
        <fieldset>
          <legend className="meta mb-3 flex w-full justify-between text-smoke">
            <span>Color</span>
            <span className="text-bone">{color}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                aria-pressed={color === c.name}
                aria-label={c.name}
                title={c.name}
                className={cx(
                  "flex items-center gap-2 border px-3 py-2 text-[13px] transition-colors",
                  color === c.name ? "border-bone" : "border-line-strong hover:border-bone/60",
                )}
              >
                <span className="h-3.5 w-3.5 ring-1 ring-bone/25" style={{ background: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Talla */}
      {product.sizes && (
        <fieldset>
          <legend className="meta mb-3 flex w-full justify-between text-smoke">
            <span>Talla {product.sizeGuide === "sneakers" ? "(MX)" : ""}</span>
            {selectedSize && selectedSize.stock <= 2 && selectedSize.stock > 0 && (
              <span className="text-lime">Quedan {selectedSize.stock}</span>
            )}
          </legend>
          <div className={cx("grid gap-1.5", product.sizeGuide === "apparel" ? "grid-cols-6" : "grid-cols-5")}>
            {product.sizes.map((s) => {
              const out = s.stock === 0;
              const selected = size === s.label;
              return (
                <button
                  key={s.label}
                  type="button"
                  disabled={out}
                  onClick={() => {
                    setSize(s.label);
                    setQty(1);
                    setError(null);
                  }}
                  aria-pressed={selected}
                  className={cx(
                    "relative h-11 border font-mono text-[13px] tabular-nums transition-colors",
                    selected && "border-bone bg-bone text-ink",
                    !selected && !out && "border-line-strong hover:border-bone",
                    out && "cursor-not-allowed border-line text-bone/25",
                  )}
                >
                  {s.label}
                  {out && <span aria-hidden className="absolute inset-0 m-auto h-px w-3/4 -rotate-[24deg] bg-bone/20" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Cantidad + CTA */}
      <div className="flex flex-col gap-3">
        <div className="flex items-stretch gap-3">
          <QuantityStepper value={qty} max={maxQty} onChange={setQty} />
          <button
            type="button"
            onClick={handleAdd}
            disabled={status === "sold_out"}
            className={cx(
              "meta flex h-12 flex-1 items-center justify-center gap-2 text-[13px] font-semibold transition-colors duration-300",
              status === "sold_out" ? "bg-coal text-bone/40" : justAdded ? "bg-lime text-ink" : "bg-bone text-ink hover:bg-lime",
            )}
          >
            {status === "sold_out" ? "Agotado" : justAdded ? (<><Check size={16} strokeWidth={2} /> Agregado</>) : "Agregar al carrito"}
          </button>
        </div>
        {error && (
          <p role="alert" className="meta text-danger">
            {error}
          </p>
        )}
        {inCart > 0 && !error && <p className="meta text-smoke">Ya tienes {inCart} en tu carrito con esta selección.</p>}
      </div>

      <a
        href={whatsappLink(`Hola SWEET MAFIA, me interesa: ${product.name}${size ? ` (talla ${size})` : ""}.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="meta flex h-12 items-center justify-center gap-2 border border-line-strong text-[12px] text-bone transition-colors hover:border-lime hover:text-lime"
      >
        <MessageCircle size={16} strokeWidth={1.6} /> Preguntar por WhatsApp
      </a>

      {/* Beneficios */}
      <ul className="grid grid-cols-1 gap-px border border-line bg-line text-[13px] sm:grid-cols-3">
        <li className="flex items-center gap-2 bg-ink p-3"><Truck size={15} strokeWidth={1.5} className="text-lime" /> Envío gratis desde {formatPriceShort(FREE_SHIPPING_FROM)}</li>
        <li className="flex items-center gap-2 bg-ink p-3"><RotateCcw size={15} strokeWidth={1.5} className="text-lime" /> Cambios en 15 días</li>
        <li className="flex items-center gap-2 bg-ink p-3"><ShieldCheck size={15} strokeWidth={1.5} className="text-lime" /> Pago seguro</li>
      </ul>
    </div>
  );
}
