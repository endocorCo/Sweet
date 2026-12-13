import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Newsletter } from "./Newsletter";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/contact";

const columns = [
  {
    title: "Tienda",
    links: [
      { href: "/shop", label: "Todo el catálogo" },
      { href: "/shop/pokemon", label: "Pokémon" },
      { href: "/shop/sneakers", label: "Sneakers" },
      { href: "/shop/ropa", label: "Ropa" },
      { href: "/shop/accesorios", label: "Accesorios" },
      { href: "/shop/coleccionables", label: "Coleccionables" },
      { href: "/shop/zona-target", label: "Zona Target" },
      { href: "/novedades", label: "Novedades" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { href: "/info/envios-y-devoluciones", label: "Envíos y devoluciones" },
      { href: "/info/faq", label: "Preguntas frecuentes" },
      { href: "/info/contacto", label: "Contacto" },
      { href: "/info/about", label: "Nosotros" },
    ],
  },
];

// Reemplaza con las cuentas oficiales de la marca.
const social = [
  { href: whatsappLink(), label: `WhatsApp ${WHATSAPP_DISPLAY}` },
  { href: "https://www.instagram.com/", label: "Instagram" },
  { href: "https://www.tiktok.com/", label: "TikTok" },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-ink md:mt-32">
      <div className="mx-auto grid max-w-[1680px] gap-12 px-4 pb-10 pt-14 sm:px-6 md:grid-cols-12 lg:px-10">
        <div className="md:col-span-5">
          <p className="display text-5xl md:text-6xl">Lanzamientos<br />primero. <span className="text-lime">Sin spam.</span></p>
          <p className="mt-4 max-w-sm text-[15px] text-smoke">Lanzamientos, reposiciones y acceso anticipado. Un correo cuando importa, nunca por llenar.</p>
          <div className="mt-6 max-w-md">
            <Newsletter />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:pl-10">
          {columns.map((c) => (
            <div key={c.title}>
              <p className="meta text-smoke">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-underline text-[15px] text-bone/85 hover:text-bone">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="meta text-smoke">Síguenos</p>
            <ul className="mt-4 space-y-2.5">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-[15px] text-bone/85 hover:text-bone">
                    {s.label}
                    <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[220px] text-[13px] leading-relaxed text-smoke">
              SWEET MAFIA es una tienda de artículos hype: Pokémon, sneakers, ropa, accesorios, coleccionables y exclusivos de Target, curados desde México.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1680px] justify-center px-4 py-6 sm:px-6 lg:px-10">
        <LogoMark className="h-auto w-full max-w-[420px]" />
      </div>

      <div className="mx-auto flex max-w-[1680px] flex-col gap-2 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
        <p className="meta text-smoke">© {new Date().getFullYear()} SWEET MAFIA. Todos los derechos reservados.</p>
        <p className="meta text-smoke">Sitio de demostración · Productos, precios e inventario ficticios</p>
      </div>
    </footer>
  );
}
