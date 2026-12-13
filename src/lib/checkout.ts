/** Reglas de envío y totales. Mismo cálculo en carrito y checkout para que nunca difieran. */

export type ShippingMethodId = "standard" | "express" | "same-day";

export const FREE_SHIPPING_FROM = 3000;

export const SHIPPING_METHODS: {
  id: ShippingMethodId;
  label: string;
  eta: string;
  price: number;
  note?: string;
}[] = [
  { id: "standard", label: "Estándar", eta: "3 a 5 días hábiles", price: 199, note: "Gratis desde $3,000" },
  { id: "express", label: "Express", eta: "1 a 2 días hábiles", price: 349 },
  { id: "same-day", label: "Mismo día", eta: "Solo CDMX y área metropolitana", price: 249 },
];

export function shippingCost(method: ShippingMethodId, subtotal: number) {
  const m = SHIPPING_METHODS.find((s) => s.id === method) ?? SHIPPING_METHODS[0];
  if (m.id === "standard" && subtotal >= FREE_SHIPPING_FROM) return 0;
  return m.price;
}

export const MX_STATES = [
  "Aguascalientes", "Baja California", "Baja California Sur", "Campeche", "Chiapas", "Chihuahua",
  "Ciudad de México", "Coahuila", "Colima", "Durango", "Estado de México", "Guanajuato", "Guerrero",
  "Hidalgo", "Jalisco", "Michoacán", "Morelos", "Nayarit", "Nuevo León", "Oaxaca", "Puebla",
  "Querétaro", "Quintana Roo", "San Luis Potosí", "Sinaloa", "Sonora", "Tabasco", "Tamaulipas",
  "Tlaxcala", "Veracruz", "Yucatán", "Zacatecas",
];
