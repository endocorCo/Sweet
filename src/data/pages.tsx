import Link from "next/link";
import { ContactForm } from "@/components/layout/ContactForm";
import { Accordion } from "@/components/ui/Accordion";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/contact";

export type InfoPage = { slug: string; title: string; kicker: string; body: React.ReactNode };

const faqs: [string, string][] = [
  ["¿Los productos son reales?", "Este sitio es una demostración. Los productos, precios e inventario son ficticios y sirven para mostrar cómo funciona la tienda."],
  ["¿Cuánto tarda mi envío?", "Estándar: 3 a 5 días hábiles. Express: 1 a 2 días hábiles. Mismo día: solo CDMX y área metropolitana si compras antes de las 13:00."],
  ["¿Puedo cambiar la talla?", "Sí. Tienes 15 días naturales para solicitar un cambio, siempre que la pieza esté sin uso, con etiquetas y en su empaque original."],
  ["¿Qué métodos de pago aceptan?", "La arquitectura está lista para tarjeta de crédito o débito, Mercado Pago y efectivo en OXXO. En esta demo no se procesa ningún pago."],
  ["¿Hacen restock?", "Algunos básicos sí. Los drops numerados normalmente no regresan. Suscríbete al newsletter para enterarte primero."],
  ["¿Puedo apartar un producto?", "No hacemos apartados. Lo que está en tu carrito no queda reservado hasta completar la compra."],
];

export const infoPages: InfoPage[] = [
  {
    slug: "about",
    title: "Nosotros",
    kicker: "Quiénes somos",
    body: (
      <>
        <p className="display max-w-4xl text-5xl leading-[0.9] md:text-7xl">Una tienda para quien ya sabe lo que busca.</p>
        <div className="mt-10 grid max-w-4xl gap-8 text-[17px] leading-relaxed text-bone/80 md:grid-cols-2">
          <p>SWEET MAFIA nació de una obsesión compartida: los tenis que se agotan en minutos, las prendas que solo existen en una tirada y las piezas de colección que terminan en una repisa y no en una caja.</p>
          <p>Curamos cada lanzamiento desde México con un criterio simple: menos referencias, mejor elegidas. Si está en la tienda es porque lo usaríamos nosotros. Si no, no entra.</p>
        </div>
        <p className="meta mt-10 text-smoke">Este sitio es un proyecto de demostración.</p>
      </>
    ),
  },
  {
    slug: "contacto",
    title: "Contacto",
    kicker: "Escríbenos",
    body: (
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="text-[17px] leading-relaxed text-bone/80">¿Dudas con un pedido, una talla o una colaboración? Mándanos WhatsApp o escríbenos aquí y te respondemos de lunes a viernes, de 10:00 a 18:00.</p>
          <dl className="meta mt-8 space-y-4 text-smoke">
            <div><dt>WhatsApp</dt><dd className="mt-1"><a href={whatsappLink("Hola SWEET MAFIA, tengo una pregunta.")} target="_blank" rel="noopener noreferrer" className="link-underline normal-case tracking-normal text-lime">{WHATSAPP_DISPLAY}</a></dd></div>
            <div><dt>Correo</dt><dd className="mt-1 normal-case tracking-normal text-bone">hola@sweetmafia.example</dd></div>
            <div><dt>Horario</dt><dd className="mt-1 text-bone">L a V · 10:00 a 18:00</dd></div>
          </dl>
        </div>
        <div className="lg:col-span-7 lg:col-start-6"><ContactForm /></div>
      </div>
    ),
  },
  {
    slug: "envios-y-devoluciones",
    title: "Envíos y devoluciones",
    kicker: "Cómo funciona",
    body: (
      <div className="grid max-w-5xl gap-12 md:grid-cols-2">
        <div>
          <h2 className="display-md text-3xl">Envíos</h2>
          <ul className="mt-5 divide-y divide-line border-y border-line text-[15px]">
            <li className="flex justify-between py-3"><span>Estándar · 3 a 5 días</span><span className="font-mono">$199 · gratis desde $3,000</span></li>
            <li className="flex justify-between py-3"><span>Express · 1 a 2 días</span><span className="font-mono">$349</span></li>
            <li className="flex justify-between py-3"><span>Mismo día · CDMX</span><span className="font-mono">$249</span></li>
          </ul>
          <p className="mt-4 text-[15px] leading-relaxed text-bone/75">Recibirás un número de rastreo por correo cuando tu pedido salga de bodega.</p>
        </div>
        <div>
          <h2 className="display-md text-3xl">Cambios y devoluciones</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-bone/75">Tienes 15 días naturales desde que recibes tu pedido para solicitar un cambio o devolución. La pieza debe estar sin uso, con etiquetas y en su empaque original. Los coleccionables abiertos, los sobres de cartas abiertos y las blind boxes no aplican.</p>
          <Link href="/info/contacto" className="meta link-underline mt-5 inline-block">Solicitar un cambio</Link>
        </div>
      </div>
    ),
  },
  {
    slug: "faq",
    title: "Preguntas frecuentes",
    kicker: "Dudas comunes",
    body: (
      <div className="max-w-3xl border-t border-line">
        {faqs.map(([q, a], i) => (
          <Accordion key={q} title={q} defaultOpen={i === 0}><p>{a}</p></Accordion>
        ))}
      </div>
    ),
  },
];
