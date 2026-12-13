"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { cx } from "@/lib/format";
import { NAV_LINKS, isActive } from "./nav";
import { MobileMenu } from "./MobileMenu";
import { SearchOverlay } from "./SearchOverlay";

export function Header() {
  const pathname = usePathname();
  const { count, openCart, hydrated } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Pequeño pulso en el contador cuando cambia
  useEffect(() => {
    if (!hydrated || count === 0) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 400);
    return () => clearTimeout(t);
  }, [count, hydrated]);

  // Atajo "/" para buscar
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={cx(
          "sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300",
          scrolled ? "border-line bg-ink/88 backdrop-blur-md" : "border-transparent bg-ink",
        )}
      >
        <div className={cx("mx-auto flex max-w-[1680px] items-center gap-6 px-4 transition-[height] duration-300 sm:px-6 lg:px-10", scrolled ? "h-14" : "h-16 md:h-[72px]")}>
          <button
            type="button"
            className="-ml-2 grid h-10 w-10 place-items-center lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
          >
            <Menu size={22} strokeWidth={1.5} />
          </button>

          <Link href="/" aria-label="SWEET MAFIA, ir al inicio" className="shrink-0 transition-opacity hover:opacity-85">
            <LogoMark className={cx("w-auto transition-[height] duration-300", scrolled ? "h-11" : "h-12 md:h-14")} />
          </Link>

          <nav aria-label="Principal" className="ml-4 hidden flex-1 items-center gap-5 lg:flex xl:ml-6 xl:gap-8">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(pathname, l.href) ? "page" : undefined}
                className={cx("meta link-underline whitespace-nowrap py-1 text-[12px]", isActive(pathname, l.href) ? "text-bone" : "text-bone/65 hover:text-bone")}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="group hidden h-10 items-center gap-3 border border-line px-3 text-bone/60 transition-colors hover:border-bone/50 hover:text-bone md:flex"
              aria-label="Buscar productos"
            >
              <Search size={16} strokeWidth={1.6} />
              <span className="meta">Buscar</span>
              <kbd className="meta border border-line px-1.5 text-[10px] text-smoke">/</kbd>
            </button>
            <button type="button" onClick={() => setSearchOpen(true)} className="grid h-10 w-10 place-items-center md:hidden" aria-label="Buscar productos">
              <Search size={20} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative ml-1 flex h-10 items-center gap-2 pl-2 pr-1 transition-colors hover:text-lime"
              aria-label={`Abrir carrito, ${count} artículos`}
              data-testid="cart-button"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              <span
                data-testid="cart-count"
                className={cx(
                  "grid h-5 min-w-5 place-items-center px-1 font-mono text-[11px] font-medium tabular-nums transition-transform duration-300",
                  count > 0 ? "bg-lime text-ink" : "bg-coal text-smoke",
                  bump && "scale-125",
                )}
              >
                {hydrated ? count : 0}
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
