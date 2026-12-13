"use client";

import { buttonClass } from "@/components/ui/ButtonLink";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-[1680px] flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-10">
      <p className="meta text-danger">Algo salió mal</p>
      <h1 className="display text-7xl sm:text-9xl">Error inesperado.</h1>
      <p className="max-w-md text-smoke">No pudimos cargar esta sección. Tu carrito sigue guardado.</p>
      <button type="button" onClick={reset} className={buttonClass("solid")}>Intentar de nuevo</button>
    </div>
  );
}
