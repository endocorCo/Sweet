/**
 * Inventario en vivo.
 *
 * La cantidad inicial de cada producto vive en src/data/products.ts (stock o sizes[].stock).
 * Las piezas que quedan se guardan en Redis (Upstash, desde el Marketplace de Vercel) y se
 * descuentan cuando Mercado Pago aprueba un pago (src/app/api/mercadopago/webhook).
 *
 * Para resurtir: cambia el número en products.ts. Al detectar que la cantidad del archivo
 * cambió, el inventario en vivo se reinicia a ese número.
 *
 * Sin las variables de Redis (por ejemplo en local) se usa el número del archivo tal cual.
 */
import type { Product } from "@/types";

import { pipeline, redisEnabled as inventoryEnabled, type Cmd } from "@/lib/redis";

export { inventoryEnabled };

/** Clave de inventario: un producto sin talla, o un producto + talla. */
export const stockKey = (slug: string, size?: string) => (size ? `${slug}|${size}` : slug);

/** Pares (clave, cantidad del archivo) de un producto. */
function baseEntries(p: Product): [string, number][] {
  return p.sizes ? p.sizes.map((s) => [stockKey(p.slug, s.label), s.stock]) : [[stockKey(p.slug), p.stock ?? 0]];
}

/**
 * Devuelve los productos con las piezas que realmente quedan.
 * Si una clave no existe o la cantidad del archivo cambió, la (re)inicia con el número del archivo.
 */
export async function withLiveStock(products: Product[]): Promise<Product[]> {
  if (!inventoryEnabled || products.length === 0) return products;
  const entries = products.flatMap(baseEntries);
  let live = new Map<string, number>();
  try {
    const keys = entries.flatMap(([k]) => [`stock:${k}`, `base:${k}`]);
    const [values] = (await pipeline([["MGET", ...keys]])) as [(string | null)[]];
    const resets: Cmd[] = [];
    entries.forEach(([k, base], i) => {
      const cur = values[i * 2];
      const savedBase = values[i * 2 + 1];
      if (cur === null || savedBase === null || Number(savedBase) !== base) {
        resets.push(["SET", `stock:${k}`, base], ["SET", `base:${k}`, base]);
        live.set(k, base);
      } else {
        live.set(k, Math.max(0, Number(cur)));
      }
    });
    if (resets.length) await pipeline(resets);
  } catch (err) {
    console.error("Inventario no disponible, se usa el del archivo", err);
    live = new Map(entries);
  }
  return products.map((p) =>
    p.sizes
      ? { ...p, sizes: p.sizes.map((s) => ({ ...s, stock: live.get(stockKey(p.slug, s.label)) ?? s.stock })) }
      : { ...p, stock: live.get(stockKey(p.slug)) ?? p.stock },
  );
}

/**
 * Descuenta las piezas de un pago aprobado. Cada pago se procesa una sola vez.
 * Devuelve false si ese pago ya se había descontado.
 */
export async function decrementForPayment(paymentId: string, items: { key: string; quantity: number }[]) {
  if (!inventoryEnabled) return false;
  const [first] = (await pipeline([["SET", `paid:${paymentId}`, "1", "NX", "EX", 60 * 60 * 24 * 365]])) as [string | null];
  if (first !== "OK") return false;
  await pipeline(items.map((i) => ["DECRBY", `stock:${i.key}`, i.quantity]));
  return true;
}
