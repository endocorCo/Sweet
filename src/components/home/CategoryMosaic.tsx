import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/types";
import { cx } from "@/lib/format";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Cada categoría tiene su propia composición dentro del mosaico. */
const layout: Record<string, { cell: string; img: string; sizes: string }> = {
  pokemon: { cell: "md:col-span-6 md:row-span-2", img: "object-[50%_40%]", sizes: "(min-width:768px) 50vw, 100vw" },
  sneakers: { cell: "md:col-span-3 md:row-span-2", img: "object-[50%_55%]", sizes: "(min-width:768px) 25vw, 100vw" },
  ropa: { cell: "md:col-span-3", img: "object-[50%_30%]", sizes: "(min-width:768px) 25vw, 50vw" },
  accesorios: { cell: "md:col-span-3", img: "object-[50%_25%]", sizes: "(min-width:768px) 25vw, 50vw" },
  coleccionables: { cell: "md:col-span-4", img: "object-center", sizes: "(min-width:768px) 33vw, 100vw" },
  "zona-target": { cell: "md:col-span-8", img: "object-[50%_50%]", sizes: "(min-width:768px) 66vw, 100vw" },
};

export function CategoryMosaic({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-[1680px] px-4 pt-20 sm:px-6 md:pt-28 lg:px-10">
      <SectionHeading index="01" title="Compra por categoría" kicker="Seis mundos, un mismo criterio" href="/shop" hrefLabel="Todo el catálogo" />
      <div className="mt-6 grid grid-cols-2 gap-2 md:auto-rows-[minmax(220px,22vw)] md:grid-cols-12 md:gap-3 xl:auto-rows-[340px]">
        {categories.map((c, i) => {
          const l = layout[c.slug];
          const wide = c.slug === "zona-target";
          const big = c.slug === "pokemon";
          return (
            <Link
              key={c.slug}
              href={`/shop/${c.slug}`}
              className={cx(
                "group relative overflow-hidden bg-coal",
                big ? "col-span-2 aspect-[4/5] md:aspect-auto" : wide ? "col-span-2 aspect-[16/9] md:aspect-auto" : "col-span-1 aspect-[3/4] md:aspect-auto",
                (c.slug === "sneakers" || c.slug === "coleccionables") && "col-span-2 aspect-[4/5] sm:col-span-1 sm:aspect-[3/4] md:aspect-auto",
                l.cell,
              )}
            >
              <Image
                src={c.image.src}
                alt={c.image.alt}
                fill
                sizes={l.sizes}
                className={cx("object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]", l.img)}
              />
              <div className="absolute inset-0 bg-ink/10 transition-colors duration-500 group-hover:bg-ink/0" />
              <div className={cx("absolute bottom-0 left-0 flex flex-col items-start", wide && "md:bottom-auto md:top-1/2 md:-translate-y-1/2")}>
                <span className="meta bg-ink px-3 pb-1 pt-2 text-smoke">{String(i + 1).padStart(2, "0")}</span>
                <span className="bg-ink transition-colors duration-300 group-hover:bg-lime group-hover:text-ink">
                  <span
                    className={cx(
                      "display flex items-center gap-3 px-3 pb-2 pt-1",
                      big || wide ? "text-5xl md:text-7xl" : "text-[34px] md:text-5xl",
                    )}
                  >
                    {c.name}
                    <ArrowUpRight className="h-[0.5em] w-[0.5em] shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={2} />
                  </span>
                  {(big || wide) && <span className="hidden max-w-sm px-3 pb-3 text-[14px] text-smoke transition-colors group-hover:text-ink/70 md:block">{c.tagline}</span>}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
