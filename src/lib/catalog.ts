import type { Availability, CategorySlug, Product } from "@/types";

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Destacados" },
  { value: "newest", label: "Novedades" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
];

export const PRICE_RANGES = [
  { id: "0-1000", label: "Menos de $1,000", min: 0, max: 999 },
  { id: "1000-3000", label: "$1,000 a $3,000", min: 1000, max: 3000 },
  { id: "3000-6000", label: "$3,000 a $6,000", min: 3001, max: 6000 },
  { id: "6000+", label: "Más de $6,000", min: 6001, max: Number.POSITIVE_INFINITY },
] as const;

export type CatalogFilters = {
  q?: string;
  category?: CategorySlug | null;
  brands?: string[];
  price?: string[];
  min?: number | null;
  max?: number | null;
  inStock?: boolean;
  sort?: SortKey;
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9@ ]/g, " ");

export function matchesQuery(p: Product, q: string) {
  const haystack = normalize([p.name, p.brand, p.category, p.description, p.colors?.map((c) => c.name).join(" ") ?? ""].join(" "));
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function totalStock(p: Product) {
  return p.sizes ? p.sizes.reduce((n, s) => n + s.stock, 0) : (p.stock ?? 0);
}

export function availability(p: Product): Availability {
  const n = totalStock(p);
  if (n === 0) return "sold_out";
  if (n <= 3) return "low_stock";
  return "in_stock";
}

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  in_stock: "En stock",
  low_stock: "Últimas piezas",
  sold_out: "Agotado",
};

export function filterProducts(list: Product[], f: CatalogFilters): Product[] {
  let out = list.slice();
  if (f.category) out = out.filter((p) => p.category === f.category);
  if (f.q?.trim()) out = out.filter((p) => matchesQuery(p, f.q!));
  if (f.brands?.length) out = out.filter((p) => f.brands!.includes(p.brand));
  if (f.price?.length) {
    const ranges = PRICE_RANGES.filter((r) => f.price!.includes(r.id));
    out = out.filter((p) => ranges.some((r) => p.price >= r.min && p.price <= r.max));
  }
  if (f.min != null) out = out.filter((p) => p.price >= f.min!);
  if (f.max != null) out = out.filter((p) => p.price <= f.max!);
  if (f.inStock) out = out.filter((p) => totalStock(p) > 0);

  switch (f.sort ?? "featured") {
    case "newest":
      out.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt));
      break;
    case "price-asc":
      out.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      out.sort((a, b) => b.price - a.price);
      break;
    default:
      out.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.releasedAt.localeCompare(a.releasedAt));
  }
  return out;
}

export const uniqueBrands = (list: Product[]) => Array.from(new Set(list.map((p) => p.brand))).sort((a, b) => a.localeCompare(b));
