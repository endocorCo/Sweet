import type { CartLine } from "@/types";
import type { ShippingMethodId } from "@/lib/checkout";

export type PaymentMethodId = "card" | "mercadopago" | "oxxo";

export type CustomerInfo = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zip: string;
};

export type CheckoutPayload = {
  customer: CustomerInfo;
  lines: CartLine[];
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  totals: { subtotal: number; shipping: number; total: number };
};

export type CheckoutResult =
  | { status: "demo"; orderId: string }
  /** Stripe Checkout o Mercado Pago Checkout Pro devuelven una URL de pago. */
  | { status: "redirect"; url: string }
  | { status: "error"; message: string };

export interface PaymentProvider {
  id: string;
  createCheckout(payload: CheckoutPayload): Promise<CheckoutResult>;
}
