import type { Metadata } from "next";
import { isAdmin } from "./auth";
import { logout, setShipped } from "./actions";
import { LoginForm } from "./LoginForm";
import { listOrders, ORDER_STATUS_LABEL, type Order } from "@/lib/orders";
import { redisEnabled } from "@/lib/redis";
import { getAllProducts } from "@/lib/repositories/products";
import { totalStock } from "@/lib/catalog";
import { cx, formatPriceShort } from "@/lib/format";

export const metadata: Metadata = { title: "Pedidos", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const dateFmt = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" });

export default async function AdminPage() {
  const shell = (children: React.ReactNode) => (
    <div className="mx-auto max-w-[1680px] px-4 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-10">{children}</div>
  );

  if (!process.env.ADMIN_PASSWORD) {
    return shell(
      <>
        <h1 className="display text-6xl md:text-8xl">Pedidos</h1>
        <p className="mt-4 max-w-lg text-smoke">Falta configurar la contraseña: agrega la variable ADMIN_PASSWORD en Vercel y vuelve a publicar.</p>
      </>,
    );
  }

  if (!(await isAdmin())) {
    return shell(
      <>
        <h1 className="display text-6xl md:text-8xl">Pedidos</h1>
        <p className="mt-3 text-smoke">Área privada de SWEET MAFIA.</p>
        <LoginForm />
      </>,
    );
  }

  const [orders, products] = await Promise.all([listOrders(), getAllProducts()]);
  const toShip = orders.filter((o) => o.status === "pagado");
  const rest = orders.filter((o) => o.status !== "pagado");

  return shell(
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <h1 className="display text-6xl md:text-8xl">Pedidos</h1>
        <form action={logout}><button className="meta link-underline text-smoke hover:text-bone">Cerrar sesión</button></form>
      </div>

      {!redisEnabled && (
        <p className="mt-6 border border-dashed border-danger/60 p-4 text-[14px] text-bone/80">
          Falta conectar la base de datos (Upstash Redis en Vercel → Storage). Sin ella no se guardan pedidos ni se descuenta el inventario.
        </p>
      )}

      <section className="mt-10">
        <h2 className="display-md text-3xl">Por enviar <span className="meta text-lime">{toShip.length}</span></h2>
        {toShip.length === 0 ? <p className="mt-3 text-smoke">No hay pedidos pagados pendientes de envío.</p> : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">{toShip.map((o) => <OrderCard key={o.id} order={o} />)}</div>
        )}
      </section>

      {rest.length > 0 && (
        <section className="mt-14">
          <h2 className="display-md text-3xl">Otros pedidos</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">{rest.map((o) => <OrderCard key={o.id} order={o} />)}</div>
        </section>
      )}

      <section className="mt-14">
        <h2 className="display-md text-3xl">Inventario</h2>
        {products.length === 0 ? <p className="mt-3 text-smoke">Todavía no hay productos.</p> : (
          <ul className="mt-4 divide-y divide-line border border-line">
            {products.map((p) => {
              const n = totalStock(p);
              return (
                <li key={p.id} className="flex items-center justify-between gap-4 px-4 py-3 text-[14px]">
                  <span className="min-w-0 truncate">{p.name}{p.sizes && <span className="meta ml-2 text-smoke">{p.sizes.map((s) => `${s.label}: ${s.stock}`).join(" · ")}</span>}</span>
                  <span className={cx("font-mono tabular-nums", n === 0 ? "text-danger" : n <= 3 ? "text-lime" : "text-bone")}>{n === 0 ? "Agotado" : `${n} pzs`}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>,
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const c = o.customer;
  return (
    <article className="border border-line">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <span className="font-mono text-[13px]">{o.id}</span>
        <span className={cx("meta", o.status === "pagado" ? "text-lime" : o.status === "cancelado" ? "text-danger" : "text-smoke")}>{ORDER_STATUS_LABEL[o.status]}</span>
      </header>
      <div className="grid gap-4 px-4 py-4 text-[14px] sm:grid-cols-2">
        <div>
          <p className="meta text-smoke">Enviar a</p>
          <p className="mt-1 font-medium">{c.fullName}</p>
          <p className="text-bone/80">{c.address}</p>
          <p className="text-bone/80">{c.city}, {c.state} · CP {c.zip}</p>
          <p className="mt-2 text-bone/80">Tel. <a href={`tel:${c.phone}`} className="link-underline">{c.phone}</a></p>
          <p className="text-bone/80"><a href={`mailto:${c.email}`} className="link-underline">{c.email}</a></p>
        </div>
        <div>
          <p className="meta text-smoke">Productos</p>
          <ul className="mt-1 space-y-1">
            {o.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3">
                <span>{l.quantity} × {l.name}{l.size ? ` · Talla ${l.size}` : ""}</span>
                <span className="font-mono tabular-nums">{formatPriceShort(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="meta mt-3 text-smoke">Envío: <span className="text-bone">{o.shippingLabel}</span></p>
          <p className="mt-1 flex justify-between font-medium"><span>Total</span><span className="font-mono tabular-nums">{formatPriceShort(o.totals.total)}</span></p>
        </div>
      </div>
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3">
        <span className="meta text-smoke">{dateFmt.format(new Date(o.createdAt))}{o.paymentId ? ` · Pago MP ${o.paymentId}` : ""}</span>
        {(o.status === "pagado" || o.status === "enviado") && (
          <form action={setShipped}>
            <input type="hidden" name="id" value={o.id} />
            <input type="hidden" name="shipped" value={o.status === "pagado" ? "1" : "0"} />
            <button className={cx("meta border px-3 py-1.5", o.status === "pagado" ? "border-lime text-lime hover:bg-lime hover:text-ink" : "border-line-strong text-smoke hover:text-bone")}>
              {o.status === "pagado" ? "Marcar como enviado" : "Deshacer enviado"}
            </button>
          </form>
        )}
      </footer>
    </article>
  );
}
