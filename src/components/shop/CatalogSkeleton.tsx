export function CatalogSkeleton() {
  return (
    <div className="mx-auto max-w-[1680px] px-4 pb-10 pt-14 sm:px-6 lg:px-10" aria-busy="true" aria-label="Cargando catálogo">
      <div className="h-24 w-2/3 animate-pulse bg-coal md:h-32" />
      <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 lg:ml-[270px]">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] animate-pulse bg-coal" />
            <div className="mt-3 h-3 w-1/3 animate-pulse bg-coal" />
            <div className="mt-2 h-4 w-2/3 animate-pulse bg-coal" />
          </div>
        ))}
      </div>
    </div>
  );
}
