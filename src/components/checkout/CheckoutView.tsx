"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { buttonClass } from "@/components/ui/ButtonLink";
import { MX_STATES, SHIPPING_METHODS, type ShippingMethodId, shippingCost } from "@/lib/checkout";
import { cx, formatPrice, formatPriceShort } from "@/lib/format";
import { getPaymentProvider, PAYMENTS_LIVE, type CustomerInfo, type PaymentMethodId } from "@/lib/payments";

const DEMO_PAYMENT_METHODS: { id: PaymentMethodId; label: string; note: string; provider: string }[] = [
  { id: "card", label: "Tarjeta de crédito o débito", note: "Visa, Mastercard y AMEX. Se captura en el formulario seguro del procesador.", provider: "Stripe" },
  { id: "mercadopago", label: "Mercado Pago", note: "Paga con tu cuenta, saldo o meses sin intereses.", provider: "Mercado Pago" },
  { id: "oxxo", label: "Efectivo en OXXO", note: "Recibes una referencia para pagar en tienda.", provider: "Stripe / Mercado Pago" },
];

const PAYMENT_METHODS = PAYMENTS_LIVE
  ? [{ id: "mercadopago" as const, label: "Mercado Pago", note: "Tarjeta de crédito o débito, saldo de Mercado Pago, meses sin intereses o efectivo en OXXO. Terminas el pago en la página segura de Mercado Pago.", provider: "Mercado Pago" }]
  : DEMO_PAYMENT_METHODS;

type Errors = Partial<Record<keyof CustomerInfo, string>>;

const empty: CustomerInfo = { fullName: "", email: "", phone: "", address: "", city: "", state: "", zip: "" };

function validate(c: CustomerInfo): Errors {
  const e: Errors = {};
  if (c.fullName.trim().length < 3) e.fullName = "Escribe tu nombre completo.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = "Correo no válido.";
  if (c.phone.replace(/\D/g, "").length !== 10) e.phone = "El teléfono debe tener 10 dígitos.";
  if (c.address.trim().length < 6) e.address = "Incluye calle, número y colonia.";
  if (c.city.trim().length < 2) e.city = "Escribe tu ciudad o municipio.";
  if (!c.state) e.state = "Selecciona un estado.";
  if (!/^\d{5}$/.test(c.zip.trim())) e.zip = "El código postal tiene 5 dígitos.";
  return e;
}

export const LAST_ORDER_KEY = "sweet-mafia:last-order";

export function CheckoutView() {
  const router = useRouter();
  const { lines, subtotal, count, hydrated, clear } = useCart();
  const [customer, setCustomer] = useState<CustomerInfo>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [shipping, setShipping] = useState<ShippingMethodId>("standard");
  const [payment, setPayment] = useState<PaymentMethodId>(PAYMENT_METHODS[0].id);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placed, setPlaced] = useState(false);

  const ship = shippingCost(shipping, subtotal);
  const total = subtotal + ship;

  const set = (k: keyof CustomerInfo) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const next = { ...customer, [k]: e.target.value };
    setCustomer(next);
    if (touched) setErrors(validate(next));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(customer);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const provider = getPaymentProvider();
      const res = await provider.createCheckout({
        customer,
        lines,
        shippingMethod: shipping,
        paymentMethod: payment,
        totals: { subtotal, shipping: ship, total },
      });
      if (res.status === "error") throw new Error(res.message);
      const orderId = res.status === "demo" ? res.orderId : ((res as { orderId?: string }).orderId ?? "");
      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customer: { fullName: customer.fullName, email: customer.email, city: customer.city, state: customer.state },
        lines,
        shippingMethod: shipping,
        paymentMethod: payment,
        totals: { subtotal, shipping: ship, total },
      };
      try {
        window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
      } catch {
        /* ignore */
      }
      if (res.status === "redirect") {
        window.location.href = res.url;
        return;
      }
      setPlaced(true);
      clear();
      router.push(`/checkout/confirmacion?order=${encodeURIComponent(orderId)}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "No pudimos procesar el pedido. Intenta de nuevo.");
      setSubmitting(false);
    }
  };

  if (!hydrated || placed) {
    return <div className="mx-auto mt-14 h-96 max-w-[1680px] animate-pulse bg-coal" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1680px] flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-10">
        <p className="display text-6xl md:text-8xl">Nada que pagar.</p>
        <p className="max-w-md text-smoke">Tu carrito está vacío. Agrega algo antes de continuar al pago.</p>
        <Link href="/shop" className={buttonClass("solid")}>Ir a la tienda</Link>
      </div>
    );
  }

  const field = (k: keyof CustomerInfo, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, span = "sm:col-span-2") => (
    <div className={span}>
      <label htmlFor={`f-${k}`} className="meta mb-2 block text-smoke">{label}</label>
      <input
        id={`f-${k}`}
        name={k}
        value={customer[k]}
        onChange={set(k)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `e-${k}` : undefined}
        className="field"
        {...props}
      />
      {errors[k] && <p id={`e-${k}`} className="meta mt-1.5 text-danger">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1680px] px-4 pt-10 sm:px-6 md:pt-14 lg:px-10">
      <div className="flex flex-col gap-3 border-b border-line pb-6 md:flex-row md:items-end md:justify-between">
        <h1 className="display text-[64px] sm:text-8xl lg:text-[140px]">Pago</h1>
        <p className="meta flex items-center gap-2 pb-2 text-smoke"><Lock size={13} /> {PAYMENTS_LIVE ? "Pago seguro con Mercado Pago" : "Pago de demostración · No se realiza ningún cobro"}</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-12 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-7">
          <section aria-labelledby="h-contact">
            <h2 id="h-contact" className="display-md flex items-baseline gap-3 text-3xl"><span className="meta text-smoke">01</span> Datos del cliente</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {field("fullName", "Nombre completo", { autoComplete: "name", placeholder: "Nombre y apellidos" })}
              {field("email", "Correo electrónico", { type: "email", autoComplete: "email", placeholder: "tu@correo.com" }, "sm:col-span-1")}
              {field("phone", "Teléfono", { type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "55 1234 5678" }, "sm:col-span-1")}
            </div>
          </section>

          <section aria-labelledby="h-ship">
            <h2 id="h-ship" className="display-md flex items-baseline gap-3 text-3xl"><span className="meta text-smoke">02</span> Dirección de envío</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {field("address", "Dirección", { autoComplete: "street-address", placeholder: "Calle, número, colonia" })}
              {field("city", "Ciudad", { autoComplete: "address-level2" }, "sm:col-span-1")}
              <div>
                <label htmlFor="f-state" className="meta mb-2 block text-smoke">Estado</label>
                <select id="f-state" value={customer.state} onChange={set("state")} aria-invalid={Boolean(errors.state)} className="field" autoComplete="address-level1">
                  <option value="">Selecciona</option>
                  {MX_STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
                {errors.state && <p className="meta mt-1.5 text-danger">{errors.state}</p>}
              </div>
              {field("zip", "Código postal", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 5, placeholder: "00000" }, "sm:col-span-1")}
            </div>
          </section>

          <section aria-labelledby="h-method">
            <h2 id="h-method" className="display-md flex items-baseline gap-3 text-3xl"><span className="meta text-smoke">03</span> Método de envío</h2>
            <div className="mt-5 divide-y divide-line border border-line">
              {SHIPPING_METHODS.map((m) => {
                const cost = shippingCost(m.id, subtotal);
                return (
                  <label key={m.id} className={cx("flex cursor-pointer items-center gap-4 p-4 transition-colors", shipping === m.id ? "bg-coal" : "hover:bg-coal/50")}>
                    <input type="radio" name="shipping" value={m.id} checked={shipping === m.id} onChange={() => setShipping(m.id)} className="peer sr-only" />
                    <Radio on={shipping === m.id} />
                    <span className="flex-1">
                      <span className="block text-[15px] font-medium">{m.label}</span>
                      <span className="meta text-smoke">{m.eta}{m.note ? ` · ${m.note}` : ""}</span>
                    </span>
                    <span className="font-mono text-[13px] tabular-nums">{cost === 0 ? <span className="text-lime">Gratis</span> : formatPriceShort(cost)}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section aria-labelledby="h-pay">
            <h2 id="h-pay" className="display-md flex items-baseline gap-3 text-3xl"><span className="meta text-smoke">04</span> Método de pago</h2>
            <div className="mt-5 divide-y divide-line border border-line">
              {PAYMENT_METHODS.map((m) => (
                <label key={m.id} className={cx("flex cursor-pointer items-start gap-4 p-4 transition-colors", payment === m.id ? "bg-coal" : "hover:bg-coal/50")}>
                  <input type="radio" name="payment" value={m.id} checked={payment === m.id} onChange={() => setPayment(m.id)} className="peer sr-only" />
                  <Radio on={payment === m.id} className="mt-1" />
                  <span className="flex-1">
                    <span className="block text-[15px] font-medium">{m.label}</span>
                    <span className="mt-0.5 block text-[13px] text-smoke">{m.note}</span>
                  </span>
                  <span className="meta text-smoke">{m.provider}</span>
                </label>
              ))}
            </div>
            {!PAYMENTS_LIVE && <div className="mt-4 border border-dashed border-lime/40 p-4 text-[14px] leading-relaxed text-bone/80">
              <p className="meta mb-1 text-lime">Modo demostración</p>
              Esta tienda no está conectada a una pasarela de pago. Al confirmar se genera un pedido de prueba y <strong className="text-bone">no se realiza ningún cargo</strong>. Nunca se piden datos de tarjeta en esta página: al integrar Stripe o Mercado Pago, el pago se captura en su formulario seguro.
            </div>}
          </section>
        </div>

        {/* Resumen */}
        <aside className="lg:col-span-5">
          <div className="border border-line lg:sticky lg:top-24">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="display text-3xl">Resumen de compra</p>
              <Link href="/cart" className="meta link-underline text-smoke hover:text-bone">Editar</Link>
            </div>
            <ul className="max-h-[340px] divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-4">
                  <div className="relative aspect-[4/5] w-14 shrink-0 bg-coal">
                    <Image src={l.image} alt="" fill sizes="56px" className="object-cover" />
                    <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center bg-bone px-1 font-mono text-[11px] text-ink">{l.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px]">{l.name}</p>
                    <p className="meta text-smoke">{[l.size && `Talla ${l.size}`, l.color].filter(Boolean).join(" · ")}</p>
                  </div>
                  <p className="font-mono text-[13px] tabular-nums">{formatPriceShort(l.unitPrice * l.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line px-5 py-5 text-[15px]">
              <div className="flex justify-between"><dt className="text-smoke">Subtotal ({count})</dt><dd className="font-mono tabular-nums">{formatPriceShort(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-smoke">Envío</dt><dd className="font-mono tabular-nums">{ship === 0 ? <span className="text-lime">Gratis</span> : formatPriceShort(ship)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg">
                <dt className="font-medium">Total</dt>
                <dd className="font-mono tabular-nums" data-testid="checkout-total">{formatPrice(total)}</dd>
              </div>
              <p className="meta pt-1 text-smoke">IVA incluido</p>
            </dl>
            <div className="border-t border-line p-5">
              {submitError && <p role="alert" className="meta mb-3 text-danger">{submitError}</p>}
              {touched && Object.keys(errors).length > 0 && (
                <p role="alert" className="meta mb-3 text-danger">Revisa los campos marcados antes de continuar.</p>
              )}
              <button type="submit" disabled={submitting} className={buttonClass("solid", "w-full justify-center disabled:opacity-60")}>
                {submitting
                  ? (<><Loader2 size={16} className="animate-spin" /> {PAYMENTS_LIVE ? "Conectando con Mercado Pago" : "Procesando pedido demo"}</>)
                  : PAYMENTS_LIVE ? `Pagar ${formatPrice(total)} con Mercado Pago` : "Confirmar pedido demo"}
              </button>
              <p className="mt-3 text-[12px] leading-relaxed text-smoke">{PAYMENTS_LIVE ? "Te llevamos a Mercado Pago para pagar. Nunca pedimos los datos de tu tarjeta en esta página." : "Al confirmar aceptas los términos de la tienda de demostración. No se realizará ningún cobro."}</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Radio({ on, className }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden className={cx("grid h-4 w-4 shrink-0 place-items-center rounded-full border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-lime", on ? "border-lime" : "border-line-strong", className)}>
      {on && <span className="h-2 w-2 rounded-full bg-lime" />}
    </span>
  );
}
