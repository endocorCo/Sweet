import type { Metadata } from "next";
import Image from "next/image";
import { getAllProducts, getDrops, getProductsBySlugs } from "@/lib/repositories/products";
import { filterProducts } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Las existencias se refrescan cada minuto (y al instante cuando se aprueba un pago). */
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Novedades",
  description: "Últimos lanzamientos de SWEET MAFIA.",
};

export default async function NovedadesPage() {
  const [drops, all] = await Promise.all([getDrops(), getAllProducts()]);
  const withProducts = await Promise.all(drops.map(async (d) => ({ ...d, products: await getProductsBySlugs(d.productSlugs) })));
  const newest = filterProducts(all, { sort: "newest" }).slice(0, 8);

  return (
    <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
      <header className="border-b border-line pb-8 pt-10 md:pt-14">
        <p className="meta text-smoke">Lanzamientos</p>
        <h1 className="display mt-3 text-[72px] sm:text-9xl lg:text-[180px]">Novedades</h1>
        <p className="mt-3 max-w-lg text-[16px] text-smoke">Cada lanzamiento tiene número, fecha y un número limitado de piezas. Cuando se termina, pasa al archivo.</p>
      </header>

      {withProducts.map((d, i) => (
        <section key={d.id} id={`drop-${d.number}`} className="scroll-mt-24 border-b border-line py-14 md:py-20">
          <div className={`grid gap-8 lg:grid-cols-12 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-coal lg:col-span-7 lg:aspect-[16/11]">
              <Image src={d.image.src} alt={d.image.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
              <span className="meta absolute left-4 top-4 bg-ink px-2 py-1">Lanzamiento {d.number}</span>
            </div>
            <div className="flex flex-col justify-end lg:col-span-5">
              <p className="display text-[120px] leading-[0.8] text-bone/15 md:text-[180px]">{d.number}</p>
              <h2 className="display mt-2 text-6xl md:text-8xl">{d.title}</h2>
              <p className="meta mt-3 text-smoke">{formatDate(d.date)} · {d.products.length} piezas</p>
              <p className="mt-4 max-w-md text-[16px] leading-relaxed text-bone/75">{d.subtitle}</p>
            </div>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-4 lg:grid-cols-4">
            {d.products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ))}

      {withProducts.length === 0 && newest.length === 0 && (
        <section className="py-20">
          <p className="display text-6xl md:text-8xl">Muy pronto.</p>
          <p className="mt-4 max-w-md text-smoke">Estamos subiendo los productos. Vuelve en unos días.</p>
        </section>
      )}

      {newest.length > 0 && <section className="pt-16">
        <SectionHeading title="Recién llegados" href="/shop?sort=newest" hrefLabel="Ver todo por fecha" />
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-4 lg:grid-cols-4">
          {newest.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>}
    </div>
  );
}
