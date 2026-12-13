import { NextResponse } from "next/server";
import { getProductBySlug } from "@/lib/repositories/products";
import { shippingCost, SHIPPING_METHODS, type ShippingMethodId } from "@/lib/checkout";
import type { CheckoutPayload, CheckoutResult } from "@/lib/payments/types";

/**
 * Crea una preferencia de Mercado Pago (Checkout Pro) y devuelve la URL de pago.
 * Los precios se recalculan aquí desde el catálogo: nunca se confía en lo que manda el navegador.
 * Requiere MERCADOPAGO_ACCESS_TOKEN en las variables de entorno (Vercel → Settings → Environment Variables).
 */
export async function POST(req: Request) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return fail("Los pagos todavía no están activados. Escríbenos por WhatsApp para completar tu compra.", 503);

  let body: CheckoutPayload;
  try {
    body = (await req.json()) as CheckoutPayload;
  } catch {
    return fail("Solicitud inválida.", 400);
  }
  if (!Array.isArray(body?.lines) || body.lines.length === 0) return fail("Tu carrito está vacío.", 400);
  if (!SHIPPING_METHODS.some((m) => m.id === body.shippingMethod)) return fail("Método de envío no válido.", 400);

  const origin = new URL(req.url).origin;
  const abs = (src: string) => (src.startsWith("http") ? src : `${origin}${src}`);

  const items: Record<string, unknown>[] = [];
  let subtotal = 0;
  for (const line of body.lines) {
    const product = await getProductBySlug(line.slug);
    const qty = Math.floor(Number(line.quantity));
    if (!product || !Number.isFinite(qty) || qty < 1) return fail("Uno de los productos ya no está disponible.", 409);
    const stock = line.size ? product.sizes?.find((s) => s.label === line.size)?.stock ?? 0 : product.stock ?? product.sizes?.reduce((a, s) => a + s.stock, 0) ?? 0;
    if (qty > stock) return fail(`No hay suficientes piezas de ${product.name}.`, 409);
    subtotal += product.price * qty;
    items.push({
      id: product.sku,
      title: [product.name, line.size && `Talla ${line.size}`, line.color].filter(Boolean).join(" · "),
      quantity: qty,
      unit_price: product.price,
      currency_id: "MXN",
      picture_url: abs(product.images[0]?.src ?? ""),
      category_id: product.category,
    });
  }

  const method = SHIPPING_METHODS.find((m) => m.id === body.shippingMethod)!;
  const ship = shippingCost(body.shippingMethod as ShippingMethodId, subtotal);
  if (ship > 0) items.push({ id: `envio-${method.id}`, title: `Envío ${method.label}`, quantity: 1, unit_price: ship, currency_id: "MXN" });

  const c = body.customer ?? ({} as CheckoutPayload["customer"]);
  const orderId = `SM-${Date.now().toString(36).toUpperCase()}`;
  const back = `${origin}/checkout/confirmacion`;
  const preference = {
    items,
    external_reference: orderId,
    statement_descriptor: "SWEET MAFIA",
    payer: {
      name: c.fullName,
      email: c.email,
      phone: { area_code: "52", number: String(c.phone ?? "").replace(/\D/g, "") },
      address: { zip_code: c.zip, street_name: c.address },
    },
    back_urls: { success: back, pending: back, failure: back },
    ...(origin.startsWith("https://") ? { auto_return: "approved" } : {}),
    metadata: { order_id: orderId, shipping_method: method.id, city: c.city, state: c.state, address: c.address, zip: c.zip, phone: c.phone },
  };

  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "X-Idempotency-Key": orderId },
    body: JSON.stringify(preference),
  });
  if (!res.ok) {
    console.error("Mercado Pago", res.status, await res.text());
    return fail("No pudimos conectar con Mercado Pago. Intenta de nuevo en un momento.", 502);
  }
  const data = (await res.json()) as { init_point?: string };
  if (!data.init_point) return fail("Mercado Pago no devolvió el enlace de pago.", 502);
  return NextResponse.json({ status: "redirect", url: data.init_point, orderId } satisfies CheckoutResult & { orderId: string });
}

function fail(message: string, status: number) {
  return NextResponse.json({ status: "error", message } satisfies CheckoutResult, { status });
}
