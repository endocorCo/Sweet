/**
 * Capa de acceso a datos.
 * Hoy lee del catálogo de demostración en memoria. Para conectar una base de datos
 * (Postgres + Prisma/Drizzle, Supabase, Sanity, Shopify Storefront, etc.) solo hay que
 * reemplazar el cuerpo de estas funciones; las páginas ya las consumen de forma async.
 */
import { products as catalog } from "@/data/products";
import { withLiveStock } from "@/lib/inventory";
import { categories, getCategory } from "@/data/categories";
import { drops } from "@/data/drops";
import type { CategorySlug, Product } from "@/types";

/** Catálogo con las piezas que realmente quedan (inventario en vivo). */
async function load(): Promise<Product[]> {
  return withLiveStock(catalog);
}

export async function getAllProducts(): Promise<Product[]> {
  return load();
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const p = catalog.find((x) => x.slug === slug);
  return p ? (await withLiveStock([p]))[0] : undefined;
}

export async function getProductsByCategory(category: CategorySlug): Promise<Product[]> {
  const products = await load();
  return products.filter((p) => p.category === category);
}

/** Orden curado para la home: mezcla categorías para que la cuadrícula respire. */
const FEATURED_ORDER: string[] = [];

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const products = await load();
  const ordered = FEATURED_ORDER.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));
  const rest = products.filter((p) => p.featured && !FEATURED_ORDER.includes(p.slug));
  return [...ordered, ...rest].slice(0, limit);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const products = await load();
  const same = products.filter((p) => p.id !== product.id && p.category === product.category);
  const rest = products.filter((p) => p.id !== product.id && p.category !== product.category && p.brand === product.brand);
  return [...same, ...rest].slice(0, limit);
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const products = await load();
  return slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));
}

export async function getCategories() {
  return categories;
}

export { getCategory };

export async function getDrops() {
  return drops;
}
