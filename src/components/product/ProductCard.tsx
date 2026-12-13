"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Product } from "@/types";
import { availability, totalStock } from "@/lib/catalog";
import { cx, formatPriceShort } from "@/lib/format";
import { Tag } from "@/components/ui/Tag";
import { useCart } from "@/components/cart/CartProvider";

type Props = {
  product: Product;
  priority?: boolean;
  sizes?: string;
  className?: string;
  /** Proporción de la foto. 4/5 por defecto. */
  aspect?: string;
};

export function ProductCard({ product, priority, sizes = "(min-width:1024px) 25vw, 50vw", className, aspect = "aspect-[4/5]" }: Props) {
  const { addItem } = useCart();
  const href = `/product/${product.slug}`;
  const [first, second] = product.images;
  const hasSecond = Boolean(second && (second.src !== first.src || second.zoom));
  const status = availability(product);
  const soldOut = status === "sold_out";

  const quickAdd = (size?: string, stockForSize?: number) => {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.shortName ?? product.name,
      brand: product.brand,
      image: first.src,
      unitPrice: product.price,
      size,
      color: product.colors?.[0]?.name,
      quantity: 1,
      maxQuantity: stockForSize ?? totalStock(product),
    });
  };

  return (
    <article className={cx("group/card relative flex flex-col", className)}>
      <div className={cx("relative overflow-hidden bg-coal", aspect)}>
        <Link href={href} aria-label={product.name} className="absolute inset-0 z-[1]">
          <Image
            src={first.src}
            alt={first.alt}
            fill
            sizes={sizes}
            priority={priority}
            className={cx(
              "object-cover transition-[transform,opacity] duration-[900ms] ease-[var(--ease-out-expo)] group-hover/card:scale-[1.035]",
              hasSecond && "group-hover/card:opacity-0",
              soldOut && "opacity-60",
            )}
          />
          {hasSecond && (
            <Image
              src={second.src}
              alt=""
              aria-hidden
              fill
              sizes={sizes}
              className="scale-[1.06] object-cover opacity-0 transition-[transform,opacity] duration-[900ms] ease-[var(--ease-out-expo)] group-hover/card:scale-100 group-hover/card:opacity-100"
              style={second.zoom ? { transform: `scale(${second.zoom})`, objectPosition: second.focus } : undefined}
            />
          )}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-[2] flex flex-col items-start gap-1">
          {product.tag && <Tag tag={product.tag} />}
          {product.compareAtPrice && <span className="meta bg-lime px-2 py-1 leading-none text-ink">Sale</span>}
        </div>

        {soldOut ? (
          <span className="meta absolute bottom-3 left-3 z-[2] bg-ink/90 px-2 py-1 text-bone">Agotado</span>
        ) : (
          <div className="absolute inset-x-0 bottom-0 z-[2] hidden translate-y-full bg-ink/92 backdrop-blur-sm transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/card:translate-y-0 group-focus-within/card:translate-y-0 md:block">
            {product.sizes ? (
              <div className="p-3">
                <p className="meta mb-2 text-smoke">Agregar rápido · Talla</p>
                <div className="flex flex-wrap gap-1">
                  {product.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      disabled={s.stock === 0}
                      onClick={() => quickAdd(s.label, s.stock)}
                      aria-label={`Agregar ${product.shortName ?? product.name} talla ${s.label}`}
                      className="meta min-w-9 border border-line-strong px-1.5 py-1.5 text-bone transition-colors hover:border-bone hover:bg-bone hover:text-ink disabled:border-line disabled:text-bone/25 disabled:line-through disabled:hover:bg-transparent"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => quickAdd()}
                aria-label={`Agregar ${product.shortName ?? product.name} al carrito`}
                className="meta flex w-full items-center justify-between p-3 text-bone transition-colors hover:bg-bone hover:text-ink"
              >
                Agregar rápido <Plus size={14} strokeWidth={1.6} />
              </button>
            )}
          </div>
        )}
      </div>

      <Link href={href} className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <p className="meta truncate text-smoke">{product.brand}</p>
          <h3 className="mt-1 line-clamp-2 text-[14px] font-medium leading-snug sm:truncate sm:text-[15px] md:text-base">{product.shortName ?? product.name}</h3>
        </div>
        <div className="shrink-0 font-mono text-[13px] tabular-nums sm:text-right">
          <span>{formatPriceShort(product.price)}</span>
          {product.compareAtPrice && (
            <span className="ml-2 text-[11px] text-smoke line-through sm:ml-0 sm:block">{formatPriceShort(product.compareAtPrice)}</span>
          )}
        </div>
      </Link>
      {status === "low_stock" && <p className="meta mt-1 text-lime">Últimas piezas</p>}
    </article>
  );
}
