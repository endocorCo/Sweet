export const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/shop", label: "Shop" },
  { href: "/shop/sneakers", label: "Sneakers" },
  { href: "/shop/streetwear", label: "Streetwear" },
  { href: "/shop/accesorios", label: "Accesorios" },
  { href: "/novedades", label: "Novedades" },
] as const;

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : href === "/shop" ? pathname === "/shop" : pathname.startsWith(href);
