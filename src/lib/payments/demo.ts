import type { PaymentProvider } from "./types";

/**
 * Proveedor de DEMOSTRACIÓN.
 * No procesa pagos ni se comunica con ningún banco. Solo genera un folio de pedido de prueba.
 */
export const demoProvider: PaymentProvider = {
  id: "demo",
  async createCheckout() {
    await new Promise((r) => setTimeout(r, 900));
    const orderId = `SM-DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    return { status: "demo", orderId };
  },
};
