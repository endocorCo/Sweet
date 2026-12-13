export default function Loading() {
  return (
    <div className="mx-auto max-w-[1680px] px-4 py-14 sm:px-6 lg:px-10" aria-busy="true" aria-label="Cargando">
      <div className="h-28 w-1/2 animate-pulse bg-coal" />
      <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[4/5] animate-pulse bg-coal" />)}
      </div>
    </div>
  );
}
