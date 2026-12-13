import type { CheckoutResult, PaymentProvider } from "./types";

/** Mercado Pago Checkout Pro: el servidor crea el cobro y el cliente paga en el sitio de Mercado Pago. */
export const mercadoPagoProvider: PaymentProvider = {
  id: "mercadopago",
  async createCheckout(payload) {
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return (await res.json()) as CheckoutResult;
    } catch {
      return { status: "error", message: "Sin conexión. Revisa tu internet e intenta de nuevo." };
    }
  },
};
