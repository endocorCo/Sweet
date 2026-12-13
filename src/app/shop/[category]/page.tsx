import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogView } from "@/components/shop/CatalogView";
import { CatalogSkeleton } from "@/components/shop/CatalogSkeleton";
import { getAllProducts, getCategories, getCategory } from "@/lib/repositories/products";

/** Las existencias se refrescan cada minuto (y al instante cuando se aprueba un pago). */
export const revalidate = 60;

type Params = { params: Promise<{ category: string }> };

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ category: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  return c ? { title: c.name, description: `${c.name} en SWEET MAFIA. ${c.tagline}` } : {};
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) notFound();
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogView products={products} categories={categories} category={c.slug} />
    </Suspense>
  );
}
