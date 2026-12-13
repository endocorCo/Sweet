import Image from "next/image";
import Link from "next/link";
import type { Drop, Product } from "@/types";
import { formatDate, formatPriceShort } from "@/lib/format";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";

type DropWithProducts = Drop & { products: Product[] };

export function LatestDrops({ drops }: { drops: DropWithProducts[] }) {
  if (drops.length === 0) return null;
  const [lead, ...rest] = drops;
  return (
    <section className="mx-auto max-w-[1680px] px-4 pt-20 sm:px-6 md:pt-28 lg:px-10">
      <SectionHeading index="03" title="Últimos lanzamientos" kicker="Lanzamientos con número y fecha" href="/novedades" hrefLabel="Todas las novedades" />

      {/* Drop principal: composición editorial a sangre */}
      <article className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-0">
        <Link href={lead.href} className="group relative aspect-[4/3] overflow-hidden bg-coal lg:col-span-8 lg:aspect-[16/11]">
          <Image src={lead.image.src} alt={lead.image.alt} fill sizes="(min-width:1024px) 66vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]" />
          <span className="display absolute -bottom-[0.1em] right-2 text-[34vw] leading-none text-bone/90 mix-blend-difference lg:text-[min(22vw,360px)]">
            {lead.number}
          </span>
        </Link>
        <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:pl-10">
          <div>
            <p className="meta text-smoke">Lanzamiento {lead.number} · {formatDate(lead.date)}</p>
            <h3 className="display mt-3 text-7xl md:text-8xl">{lead.title}</h3>
            <p className="mt-4 max-w-sm text-[16px] leading-relaxed text-bone/75">{lead.subtitle}</p>
          </div>
          <ul className="grid grid-cols-2 gap-px border border-line bg-line">
            {lead.products.slice(0, 4).map((p) => (
              <li key={p.id} className="bg-ink">
                <Link href={`/product/${p.slug}`} className="group flex items-center gap-3 p-2">
                  <span className="relative aspect-square w-14 shrink-0 overflow-hidden bg-coal">
                    <Image src={p.images[0].src} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] leading-tight">{p.shortName ?? p.name}</span>
                    <span className="font-mono text-[11px] text-smoke">{formatPriceShort(p.price)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href={lead.href} className="w-full">Descubrir el lanzamiento</ButtonLink>
        </div>
      </article>

      {/* Drops anteriores: tarjetas horizontales */}
      <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-4">
        {rest.map((d, i) => (
          <article key={d.id} className={i === 1 ? "md:mt-24" : undefined}>
            <Link href={d.href} className="group grid grid-cols-5 items-end gap-4">
              <div className="relative col-span-3 aspect-[3/4] overflow-hidden bg-coal">
                <Image src={d.image.src} alt={d.image.alt} fill sizes="(min-width:768px) 30vw, 60vw" className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" />
              </div>
              <div className="col-span-2 pb-1">
                <p className="display text-6xl text-bone/25 transition-colors group-hover:text-lime md:text-7xl">{d.number}</p>
                <h3 className="display-md mt-2 text-3xl md:text-4xl">{d.title}</h3>
                <p className="meta mt-2 text-smoke">{formatDate(d.date)} · {d.products.length} piezas</p>
                <p className="mt-3 hidden text-[14px] leading-relaxed text-bone/70 lg:block">{d.subtitle}</p>
                <span className="meta link-underline mt-4 inline-block">Ver lanzamiento</span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
