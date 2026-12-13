import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { decrementForPayment } from "@/lib/inventory";
import { getOrder, saveOrder } from "@/lib/orders";

/**
 * Notificaciones de Mercado Pago. No confiamos en el aviso: con el id consultamos el pago
 * directamente a Mercado Pago con nuestro Access Token y actuamos según su estado real.
 */
export async function POST(req: Request) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) return NextResponse.json({ ok: false }, { status: 503 });

  const url = new URL(req.url);
  let body: { type?: string; action?: string; data?: { id?: string | number } } = {};
  try {
    body = await req.json();
  } catch {
    /* algunos avisos llegan solo con query string */
  }
  const type = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const paymentId = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");
  if (type !== "payment" || !/^\d+$/.test(paymentId)) return NextResponse.json({ ok: true, ignored: true });

  const res = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return NextResponse.json({ ok: false }, { status: 502 });
  const payment = (await res.json()) as { status?: string; external_reference?: string };

  const order = payment.external_reference ? await getOrder(payment.external_reference) : null;
  if (!order) return NextResponse.json({ ok: true, ignored: "sin pedido" });

  if (payment.status === "approved") {
    const first = await decrementForPayment(paymentId, order.lines.map((l) => ({ key: l.key, quantity: l.quantity })));
    if (order.status === "esperando_pago" || order.status === "pendiente_oxxo") {
      await saveOrder({ ...order, status: "pagado", paymentId, paidAt: new Date().toISOString() });
    }
    if (first) revalidatePath("/", "layout");
  } else if ((payment.status === "pending" || payment.status === "in_process") && order.status === "esperando_pago") {
    await saveOrder({ ...order, status: "pendiente_oxxo", paymentId });
  } else if ((payment.status === "cancelled" || payment.status === "rejected") && order.status === "pendiente_oxxo") {
    await saveOrder({ ...order, status: "cancelado", paymentId });
  }
  return NextResponse.json({ ok: true });
}
