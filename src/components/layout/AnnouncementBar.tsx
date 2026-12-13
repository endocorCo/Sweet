import Link from "next/link";

export function AnnouncementBar() {
  return (
    <div className="border-b border-line bg-forest text-bone">
      <div className="meta mx-auto flex h-8 max-w-[1680px] items-center justify-center gap-6 px-4 text-[10.5px] sm:justify-between sm:px-6 lg:px-10">
        <span className="hidden sm:inline">Tienda demo · Catálogo y precios ficticios</span>
        <Link href="/novedades" className="link-underline">Lanzamiento 014 “Nocturno” ya disponible</Link>
        <span className="hidden sm:inline">Envío gratis desde $3,000 MXN</span>
      </div>
    </div>
  );
}
