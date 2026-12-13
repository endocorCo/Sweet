"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, CategorySlug, Product } from "@/types";
import { PRICE_RANGES, SORT_OPTIONS, type SortKey, filterProducts, uniqueBrands } from "@/lib/catalog";
import { cx } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";

type Props = {
  products: Product[];
  categories: Category[];
  /** Si viene de /shop/[category], la categoría queda fija. */
  category?: CategorySlug;
};

const parseNum = (v: string | null) => {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export function CatalogView({ products, categories, category }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  // Estado derivado de la URL (compartible y persistente al recargar)
  const q = params.get("q") ?? "";
  const brands = params.getAll("brand");
  const price = params.getAll("price");
  const min = parseNum(params.get("min"));
  const max = parseNum(params.get("max"));
  const inStock = params.get("stock") === "1";
  const sortParam = params.get("sort") as SortKey | null;
  const sort: SortKey = SORT_OPTIONS.some((o) => o.value === sortParam) ? sortParam! : "featured";
  const catParam = params.get("category") as CategorySlug | null;
  const activeCategory = category ?? (categories.some((c) => c.slug === catParam) ? catParam : null);

  const [query, setQuery] = useState(q);
  useEffect(() => setQuery(q), [q]);

  const update = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    const qs = next.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  // Búsqueda con debounce
  useEffect(() => {
    if (query === q) return;
    const t = setTimeout(() => update((p) => (query.trim() ? p.set("q", query.trim()) : p.delete("q"))), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const toggle = (key: string, value: string) =>
    update((p) => {
      const all = p.getAll(key);
      p.delete(key);
      (all.includes(value) ? all.filter((v) => v !== value) : [...all, value]).forEach((v) => p.append(key, v));
    });

  const scoped = useMemo(() => (activeCategory ? products.filter((p) => p.category === activeCategory) : products), [products, activeCategory]);
  const brandOptions = useMemo(() => uniqueBrands(scoped), [scoped]);
  const results = useMemo(
    () => filterProducts(products, { q, category: activeCategory, brands, price, min, max, inStock, sort }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, q, activeCategory, brands.join(), price.join(), min, max, inStock, sort],
  );

  // Si el usuario estaba más abajo de la cuadrícula al filtrar, lo regresamos al inicio de los resultados
  const signature = results.map((p) => p.id).join();
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = gridRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 140;
    if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
  }, [signature]);

  const activeChips: { label: string; onRemove: () => void }[] = [
    ...(q ? [{ label: `“${q}”`, onRemove: () => update((p) => p.delete("q")) }] : []),
    ...brands.map((b) => ({ label: b, onRemove: () => toggle("brand", b) })),
    ...price.map((id) => ({ label: PRICE_RANGES.find((r) => r.id === id)?.label ?? id, onRemove: () => toggle("price", id) })),
    ...(min != null ? [{ label: `Desde $${min.toLocaleString("es-MX")}`, onRemove: () => update((p) => p.delete("min")) }] : []),
    ...(max != null ? [{ label: `Hasta $${max.toLocaleString("es-MX")}`, onRemove: () => update((p) => p.delete("max")) }] : []),
    ...(inStock ? [{ label: "Solo disponibles", onRemove: () => update((p) => p.delete("stock")) }] : []),
  ];

  const clearAll = () =>
    update((p) => {
      ["q", "brand", "price", "min", "max", "stock"].forEach((k) => p.delete(k));
    });

  useEffect(() => {
    if (!filtersOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [filtersOpen]);

  const categoryHref = (slug?: string) => {
    const keep = new URLSearchParams();
    if (q) keep.set("q", q);
    if (sort !== "featured") keep.set("sort", sort);
    const qs = keep.toString();
    return `${slug ? `/shop/${slug}` : "/shop"}${qs ? `?${qs}` : ""}`;
  };

  const filters = (
    <div className="space-y-9">
      <FilterGroup title="Categoría">
        <ul className="space-y-1">
          <li>
            <Link href={categoryHref()} className={cx("flex justify-between py-1 text-[15px]", !activeCategory ? "text-bone" : "text-bone/55 hover:text-bone")}>
              Todo <span className="font-mono text-[12px] text-smoke">{products.length}</span>
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={categoryHref(c.slug)}
                className={cx("flex justify-between py-1 text-[15px]", activeCategory === c.slug ? "text-bone" : "text-bone/55 hover:text-bone")}
                aria-current={activeCategory === c.slug ? "page" : undefined}
              >
                <span className="flex items-center gap-2">
                  {activeCategory === c.slug && <span className="h-1.5 w-1.5 bg-lime" />}
                  {c.name}
                </span>
                <span className="font-mono text-[12px] text-smoke">{products.filter((p) => p.category === c.slug).length}</span>
              </Link>
            </li>
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Marca">
        <ul className="space-y-0.5">
          {brandOptions.map((b) => (
            <li key={b}>
              <Check label={b} checked={brands.includes(b)} onChange={() => toggle("brand", b)} count={scoped.filter((p) => p.brand === b).length} />
            </li>
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Precio (MXN)">
        <ul className="space-y-0.5">
          {PRICE_RANGES.map((r) => (
            <li key={r.id}>
              <Check
                label={r.label}
                checked={price.includes(r.id)}
                onChange={() => toggle("price", r.id)}
                count={scoped.filter((p) => p.price >= r.min && p.price <= r.max).length}
              />
            </li>
          ))}
        </ul>
        <PriceInputs
          key={`${min}-${max}`}
          min={min}
          max={max}
          onApply={(a, b) =>
            update((p) => {
              if (a == null) p.delete("min");
              else p.set("min", String(a));
              if (b == null) p.delete("max");
              else p.set("max", String(b));
            })
          }
        />
      </FilterGroup>

      <FilterGroup title="Disponibilidad">
        <Check label="Solo disponibles" checked={inStock} onChange={() => update((p) => (inStock ? p.delete("stock") : p.set("stock", "1")))} />
      </FilterGroup>
    </div>
  );

  const current = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="mx-auto max-w-[1680px] px-4 pb-10 sm:px-6 lg:px-10">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 pt-10 md:flex-row md:items-end md:justify-between md:pt-14">
        <div>
          <nav aria-label="Ruta" className="meta text-smoke">
            <Link href="/" className="hover:text-bone">Inicio</Link> / <Link href="/shop" className="hover:text-bone">Tienda</Link>
            {current && <> / <span className="text-bone">{current.name}</span></>}
          </nav>
          <h1 className="display mt-3 text-[64px] sm:text-8xl lg:text-[140px]">{current ? current.name : "Tienda"}</h1>
          {current && <p className="mt-2 max-w-md text-[15px] text-smoke">{current.tagline}</p>}
        </div>
        <p className="meta text-smoke" aria-live="polite" data-testid="results-count">
          <span className="font-mono text-[28px] text-bone tabular-nums">{String(results.length).padStart(2, "0")}</span>{" "}
          {results.length === 1 ? "resultado" : "resultados"}
        </p>
      </div>

      {/* Tabs de categoría */}
      <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 py-3 sm:mx-0 sm:px-0">
        <Link href={categoryHref()} className={cx("meta shrink-0 px-3 py-2 transition-colors", !activeCategory ? "bg-bone text-ink" : "text-bone/60 hover:text-bone")}>
          Todo
        </Link>
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={categoryHref(c.slug)}
            className={cx("meta shrink-0 px-3 py-2 transition-colors", activeCategory === c.slug ? "bg-bone text-ink" : "text-bone/60 hover:text-bone")}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {/* Toolbar */}
      <div className="sticky top-14 z-30 -mx-4 flex flex-wrap items-center gap-2 border-b border-line bg-ink/92 px-4 py-3 backdrop-blur-md sm:mx-0 sm:px-0">
        <label className="relative flex min-w-0 flex-1 items-center md:max-w-sm">
          <Search size={16} strokeWidth={1.6} className="pointer-events-none absolute left-3 text-smoke" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar en el catálogo"
            className="field h-10 py-0 pl-9 text-[14px]"
            aria-label="Buscar en el catálogo"
            data-testid="catalog-search"
          />
        </label>
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="meta flex h-10 items-center gap-2 border border-line-strong px-3 lg:hidden"
        >
          <SlidersHorizontal size={14} strokeWidth={1.6} /> Filtros {activeChips.length > 0 && <span className="bg-lime px-1 text-ink">{activeChips.length}</span>}
        </button>
        <label className="ml-auto flex items-center gap-2">
          <span className="meta hidden text-smoke sm:inline">Ordenar</span>
          <select
            value={sort}
            onChange={(e) => update((p) => (e.target.value === "featured" ? p.delete("sort") : p.set("sort", e.target.value)))}
            className="field h-10 w-auto py-0 text-[14px]"
            aria-label="Ordenar productos"
            data-testid="sort-select"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-4">
          {activeChips.map((c) => (
            <button key={c.label} type="button" onClick={c.onRemove} className="meta flex items-center gap-1.5 border border-line-strong px-2.5 py-1.5 transition-colors hover:border-bone">
              {c.label} <X size={12} />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="meta link-underline ml-1 text-smoke hover:text-bone">Limpiar todo</button>
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[230px_1fr] xl:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filtros">
          <div className="no-scrollbar sticky top-32 max-h-[calc(100svh-9rem)] overflow-y-auto pb-8">{filters}</div>
        </aside>

        <div ref={gridRef} className={cx("transition-opacity duration-200", isPending && "opacity-60")}>
          {results.length === 0 ? (
            <div className="flex flex-col items-start gap-5 border border-line p-8 md:p-14">
              <p className="display text-6xl md:text-7xl">Nada por aquí.</p>
              <p className="max-w-md text-smoke">No encontramos productos con esos filtros. Prueba quitando alguno o busca otra marca.</p>
              <button type="button" onClick={clearAll} className="meta bg-bone px-4 py-3 text-ink hover:bg-lime">Limpiar filtros</button>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-4 2xl:grid-cols-4" data-testid="product-grid">
              {results.map((p, i) => (
                <li key={p.id}>
                  <ProductCard product={p} priority={i < 3} sizes="(min-width:1536px) 20vw, (min-width:768px) 28vw, 50vw" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Drawer de filtros móvil */}
      <div className={cx("fixed inset-0 z-[70] lg:hidden", filtersOpen ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!filtersOpen}>
        <button
          type="button"
          tabIndex={-1}
          aria-label="Cerrar filtros"
          onClick={() => setFiltersOpen(false)}
          className={cx("absolute inset-0 bg-ink/70 transition-opacity duration-300", filtersOpen ? "opacity-100" : "opacity-0")}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtros"
          className={cx(
            "absolute bottom-0 left-0 top-0 flex w-[88%] max-w-sm flex-col border-r border-line bg-ink transition-transform duration-500 ease-[var(--ease-out-expo)]",
            filtersOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <p className="display text-4xl">Filtros</p>
            <button type="button" onClick={() => setFiltersOpen(false)} aria-label="Cerrar" className="grid h-10 w-10 place-items-center">
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6">{filters}</div>
          <div className="grid grid-cols-2 gap-2 border-t border-line p-4">
            <button type="button" onClick={clearAll} className="meta h-12 border border-line-strong">Limpiar</button>
            <button type="button" onClick={() => setFiltersOpen(false)} className="meta h-12 bg-bone text-ink">
              Ver {results.length}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="meta mb-3 border-b border-line pb-2 text-smoke">{title}</p>
      {children}
    </div>
  );
}

function Check({ label, checked, onChange, count }: { label: string; checked: boolean; onChange: () => void; count?: number }) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 py-1 text-[15px]">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={cx(
          "grid h-4 w-4 shrink-0 place-items-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-lime",
          checked ? "border-lime bg-lime" : "border-line-strong group-hover:border-bone",
        )}
      >
        {checked && <span className="h-1.5 w-1.5 bg-ink" />}
      </span>
      <span className={cx("flex-1", checked ? "text-bone" : "text-bone/70 group-hover:text-bone")}>{label}</span>
      {count != null && <span className="font-mono text-[12px] text-smoke">{count}</span>}
    </label>
  );
}

function PriceInputs({ min, max, onApply }: { min: number | null; max: number | null; onApply: (a: number | null, b: number | null) => void }) {
  const [a, setA] = useState(min?.toString() ?? "");
  const [b, setB] = useState(max?.toString() ?? "");
  const [err, setErr] = useState<string | null>(null);
  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const na = a === "" ? null : Number(a);
    const nb = b === "" ? null : Number(b);
    if ((na != null && (!Number.isFinite(na) || na < 0)) || (nb != null && (!Number.isFinite(nb) || nb < 0))) {
      setErr("Usa solo números positivos.");
      return;
    }
    if (na != null && nb != null && na > nb) {
      setErr("El mínimo no puede ser mayor al máximo.");
      return;
    }
    setErr(null);
    onApply(na, nb);
  };
  return (
    <form onSubmit={apply} className="mt-4">
      <div className="flex items-center gap-2">
        <input inputMode="numeric" value={a} onChange={(e) => setA(e.target.value.replace(/[^\d]/g, ""))} placeholder="Mín" aria-label="Precio mínimo" className="field h-10 py-0 text-[14px]" />
        <span className="text-smoke">/</span>
        <input inputMode="numeric" value={b} onChange={(e) => setB(e.target.value.replace(/[^\d]/g, ""))} placeholder="Máx" aria-label="Precio máximo" className="field h-10 py-0 text-[14px]" />
        <button type="submit" className="meta h-10 shrink-0 border border-line-strong px-3 hover:bg-bone hover:text-ink">OK</button>
      </div>
      {err && <p className="meta mt-2 text-danger" role="alert">{err}</p>}
    </form>
  );
}
