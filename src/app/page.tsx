import { Hero } from "@/components/home/Hero";
import { BrandBar } from "@/components/home/BrandBar";
import { CategoryMosaic } from "@/components/home/CategoryMosaic";
import { FeaturedDrops } from "@/components/home/FeaturedDrops";
import { Manifesto } from "@/components/home/Manifesto";
import { LatestDrops } from "@/components/home/LatestDrops";
import { getCategories, getDrops, getFeaturedProducts, getProductsBySlugs } from "@/lib/repositories/products";

/** Las existencias se refrescan cada minuto (y al instante cuando se aprueba un pago). */
export const revalidate = 60;

export default async function HomePage() {
  const [categories, featured, drops] = await Promise.all([getCategories(), getFeaturedProducts(8), getDrops()]);
  const dropsWithProducts = await Promise.all(drops.map(async (d) => ({ ...d, products: await getProductsBySlugs(d.productSlugs) })));

  return (
    <>
      <Hero />
      <BrandBar />
      <CategoryMosaic categories={categories} />
      <FeaturedDrops products={featured} />
      <Manifesto />
      <LatestDrops drops={dropsWithProducts} />
    </>
  );
}
