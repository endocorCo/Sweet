/**
 * Pedidos guardados en Redis.
 * - Se crean como "esperando_pago" al mandar al cliente a Mercado Pago (caducan en 30 días si no paga).
 * - El webhook de Mercado Pago los pasa a "pagado" o "pendiente_oxxo" y los agrega a la lista de pedidos.
 * - Desde /admin se marcan como "enviado".
 */
import { pipeline, redisEnabled } from "@/lib/redis";
import type { CustomerInfo } from "@/lib/payments/types";

export type OrderStatus = "esperando_pago" | "pendiente_oxxo" | "pagado" | "enviado" | "cancelado";

export type OrderLine = { key: string; slug: string; name: string; size?: string; color?: string; quantity: number; unitPrice: number };

export type Order = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: CustomerInfo;
  lines: OrderLine[];
  shippingMethod: string;
  shippingLabel: string;
  totals: { subtotal: number; shipping: number; total: number };
  paymentId?: string;
  paidAt?: string;
  shippedAt?: string;
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  esperando_pago: "Esperando pago",
  pendiente_oxxo: "Pendiente (OXXO)",
  pagado: "Pagado · Por enviar",
  enviado: "Enviado",
  cancelado: "Cancelado",
};

const k = (id: string) => `order:${id}`;
const THIRTY_DAYS = 60 * 60 * 24 * 30;

export async function saveDraftOrder(order: Order) {
  if (!redisEnabled) return;
  await pipeline([["SET", k(order.id), JSON.stringify(order), "EX", THIRTY_DAYS]]);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!redisEnabled) return null;
  const [raw] = (await pipeline([["GET", k(id)]])) as [string | null];
  return raw ? (JSON.parse(raw) as Order) : null;
}

/** Guarda el pedido sin caducidad y lo agrega a la lista que ve el administrador. */
export async function saveOrder(order: Order) {
  if (!redisEnabled) return;
  await pipeline([
    ["SET", k(order.id), JSON.stringify(order)],
    ["ZADD", "orders", Date.parse(order.createdAt), order.id],
  ]);
}

export async function listOrders(limit = 200): Promise<Order[]> {
  if (!redisEnabled) return [];
  const [ids] = (await pipeline([["ZRANGE", "orders", 0, limit - 1, "REV"]])) as [string[]];
  if (!ids?.length) return [];
  const [raws] = (await pipeline([["MGET", ...ids.map(k)]])) as [(string | null)[]];
  return raws.filter((r): r is string => Boolean(r)).map((r) => JSON.parse(r) as Order);
}
