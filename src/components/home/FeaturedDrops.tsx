import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FeaturedDrops({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-[1680px] px-4 pt-20 sm:px-6 md:pt-28 lg:px-10">
      <SectionHeading index="02" title="Destacados" kicker="Selección de la semana" href="/shop" hrefLabel="Ver catálogo" />
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-4 lg:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}
