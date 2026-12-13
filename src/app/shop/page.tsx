import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/components/shop/CatalogView";
import { CatalogSkeleton } from "@/components/shop/CatalogSkeleton";
import { getAllProducts, getCategories } from "@/lib/repositories/products";

export const metadata: Metadata = {
  title: "Shop",
  description: "Todo el catálogo de SWEET MAFIA: sneakers, streetwear, accesorios, collectibles y hype essentials.",
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogView products={products} categories={categories} />
    </Suspense>
  );
}
