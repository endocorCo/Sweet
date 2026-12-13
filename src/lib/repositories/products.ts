/**
 * Capa de acceso a datos.
 * Hoy lee del catálogo de demostración en memoria. Para conectar una base de datos
 * (Postgres + Prisma/Drizzle, Supabase, Sanity, Shopify Storefront, etc.) solo hay que
 * reemplazar el cuerpo de estas funciones; las páginas ya las consumen de forma async.
 */
import { products } from "@/data/products";
import { categories, getCategory } from "@/data/categories";
import { drops } from "@/data/drops";
import type { CategorySlug, Product } from "@/types";

export async function getAllProducts(): Promise<Product[]> {
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return products.find((p) => p.slug === slug);
}

export async function getProductsByCategory(category: CategorySlug): Promise<Product[]> {
  return products.filter((p) => p.category === category);
}

/** Orden curado para la home: mezcla categorías para que la cuadrícula respire. */
const FEATURED_ORDER = [
  "air-jordan-1-retro-high-og-bred-toe",
  "sweet-mafia-heavyweight-hoodie-ash",
  "bearbrick-gold-hoops-400-set",
  "nike-dunk-low-panda",
  "bape-camo-daypack",
  "essentials-pullover-hoodie-wood",
  "new-era-59fifty-black-on-black",
  "sweet-mafia-studio-runner-olive",
];

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const ordered = FEATURED_ORDER.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));
  const rest = products.filter((p) => p.featured && !FEATURED_ORDER.includes(p.slug));
  return [...ordered, ...rest].slice(0, limit);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const same = products.filter((p) => p.id !== product.id && p.category === product.category);
  const rest = products.filter((p) => p.id !== product.id && p.category !== product.category && p.brand === product.brand);
  return [...same, ...rest].slice(0, limit);
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  return slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));
}

export async function getCategories() {
  return categories;
}

export { getCategory };

export async function getDrops() {
  return drops;
}
