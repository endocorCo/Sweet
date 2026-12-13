import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/checkout/OrderConfirmation";

export const metadata: Metadata = { title: "Pedido confirmado", robots: { index: false } };

export default function ConfirmationPage() {
  return <OrderConfirmation />;
}
