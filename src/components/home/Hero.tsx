import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Monogram } from "@/components/brand/Logo";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export function Hero() {
  return (
    <section className="relative border-b border-line" aria-label="Destacado">
      <div className="mx-auto grid max-w-[1680px] lg:min-h-[max(640px,calc(100svh-104px))] lg:grid-cols-12">
        {/* Foto principal */}
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/12] lg:col-span-8 lg:aspect-auto">
          <Image
            src={u("1590330297626-d7aff25a0431")}
            alt="Modelo con chamarra negra y pantalón blanco sentada sobre concreto"
            fill
            priority
            sizes="(min-width:1024px) 66vw, 100vw"
            className="animate-[fade-up_1.2s_var(--ease-out-expo)_both] object-cover object-[50%_30%]"
          />
          <div className="absolute left-4 top-4 flex items-center gap-3 sm:left-6 sm:top-6 lg:left-10">
            <span className="meta bg-ink/85 px-2 py-1 text-bone">Lanzamiento 014 · Nocturno</span>
            <span className="meta hidden bg-lime px-2 py-1 text-ink sm:inline">Disponible</span>
          </div>

          <h1 className="display absolute bottom-0 left-0 z-10 translate-y-[0.05em] px-3 text-[19vw] text-bone sm:px-5 sm:text-[17vw] lg:px-8 lg:text-[min(11.5vw,190px)]">
            <span className="block animate-[fade-up_0.9s_var(--ease-out-expo)_0.1s_both]">No es para</span>
            <span className="block animate-[fade-up_0.9s_var(--ease-out-expo)_0.22s_both]">
              cualquie<span className="text-lime">ra.</span>
            </span>
          </h1>
        </div>

        {/* Columna editorial */}
        <div className="relative flex flex-col justify-between gap-10 border-line px-4 pb-8 pt-12 sm:px-6 lg:col-span-4 lg:border-l lg:px-8 lg:pb-10 lg:pt-8">
          <div className="hidden items-start justify-between lg:flex">
            <dl className="meta grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-smoke">
              <dt>Lanzam.</dt><dd className="text-bone">014 / Nocturno</dd>
              <dt>Fecha</dt><dd className="text-bone">12.12.2026</dd>
              <dt>Piezas</dt><dd className="text-bone">04 referencias</dd>
            </dl>
            <Monogram className="h-9 w-auto text-bone" />
          </div>

          <Link href="/product/air-jordan-1-retro-high-og-bred-toe" className="group relative hidden aspect-[4/5] w-full max-w-[340px] self-end overflow-hidden bg-coal lg:block">
            <Image
              src={u("1460353581641-37baddab0fa2")}
              alt="Tenis Nike blancos sobre camino de concreto negro"
              fill
              sizes="340px"
              className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-105"
            />
            <span className="meta absolute bottom-0 left-0 bg-ink px-3 py-2 text-bone">Ver la selección →</span>
          </Link>

          <div className="max-w-md">
            <p className="text-[17px] leading-relaxed text-bone/85 md:text-lg">
              Pokémon, sneakers, ropa y piezas de colección elegidas una por una. Tiradas cortas, sin resurtido garantizado.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <ButtonLink href="/shop" className="min-w-[200px]">Comprar ahora</ButtonLink>
              <ButtonLink href="/novedades" variant="outline">Ver lanzamiento</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
