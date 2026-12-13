import { demoProvider } from "./demo";
import { mercadoPagoProvider } from "./mercadopago";
import type { PaymentProvider } from "./types";

/**
 * Punto único de integración de pagos.
 *
 * STRIPE (Checkout Sessions)
 *   1. npm i stripe
 *   2. Crea src/app/api/checkout/route.ts que reciba CheckoutPayload, recalcule precios
 *      en el servidor desde la base de datos (nunca confíes en el precio del cliente) y llame
 *      stripe.checkout.sessions.create({ mode: "payment", line_items, success_url, cancel_url }).
 *   3. Devuelve { status: "redirect", url: session.url } y agrega un webhook
 *      (checkout.session.completed) para marcar la orden como pagada.
 *
 * MERCADO PAGO (Checkout Pro)
 *   1. npm i mercadopago
 *   2. En la misma ruta, crea una Preference con items y back_urls y devuelve init_point
 *      como { status: "redirect", url }.
 *   3. Registra el webhook de notificaciones para actualizar la orden.
 *
 * Mientras NEXT_PUBLIC_PAYMENT_PROVIDER sea "demo", ningún cobro se realiza.
 */
const providers: Record<string, PaymentProvider> = {
  demo: demoProvider,
  mercadopago: mercadoPagoProvider,
};

/** true cuando se cobra de verdad (no demo). */
export const PAYMENTS_LIVE = (process.env.NEXT_PUBLIC_PAYMENT_PROVIDER ?? "demo") === "mercadopago";

export function getPaymentProvider(): PaymentProvider {
  const id = process.env.NEXT_PUBLIC_PAYMENT_PROVIDER ?? "demo";
  return providers[id] ?? demoProvider;
}

export * from "./types";
