/**
 * Tipos de dominio. Están pensados para mapear 1:1 con tablas de una base de datos futura
 * (products, product_images, product_variants, orders, order_items, users).
 */

export type CategorySlug =
  | "pokemon"
  | "sneakers"
  | "ropa"
  | "accesorios"
  | "coleccionables"
  | "zona-target";

export type ProductTag = "NEW" | "EXCLUSIVE" | "BEST SELLER";

export type ProductImage = {
  src: string;
  alt: string;
  /** Encuadre opcional para tomas de detalle (CSS object-position). */
  focus?: string;
  /** Zoom de detalle dentro de la galería (1 = sin zoom). */
  zoom?: number;
};

export type ProductColor = { name: string; hex: string };

export type SizeOption = { label: string; stock: number };

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  /** Nombre corto para tarjetas y carrito. */
  shortName?: string;
  brand: string;
  category: CategorySlug;
  /** Precio en MXN, enteros (sin centavos) para evitar errores de redondeo. */
  price: number;
  compareAtPrice?: number;
  tag?: ProductTag;
  /** ISO date. Sirve para ordenar por novedades. */
  releasedAt: string;
  images: ProductImage[];
  colors?: ProductColor[];
  sizes?: SizeOption[];
  /** Stock total para productos sin talla. */
  stock?: number;
  sizeGuide?: "sneakers" | "apparel" | "caps";
  description: string;
  details: string[];
  featured?: boolean;
};

export type Category = {
  slug: CategorySlug;
  name: string;
  tagline: string;
  image: ProductImage;
};

export type Drop = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  image: ProductImage;
  href: string;
  productSlugs: string[];
};

export type CartLine = {
  /** productId + talla + color. Evita mezclar variantes distintas. */
  key: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  unitPrice: number;
  size?: string;
  color?: string;
  quantity: number;
  maxQuantity: number;
};

export type Availability = "in_stock" | "low_stock" | "sold_out";
