import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Pago", robots: { index: false } };

export default function CheckoutPage() {
  return <CheckoutView />;
}
