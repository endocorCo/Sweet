export const NAV_LINKS = [
  { href: "/shop", label: "Tienda" },
  { href: "/shop/pokemon", label: "Pokémon" },
  { href: "/shop/sneakers", label: "Sneakers" },
  { href: "/shop/ropa", label: "Ropa" },
  { href: "/shop/accesorios", label: "Accesorios" },
  { href: "/shop/coleccionables", label: "Coleccionables" },
  { href: "/shop/zona-target", label: "Zona Target" },
] as const;

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : href === "/shop" ? pathname === "/shop" : pathname.startsWith(href);
