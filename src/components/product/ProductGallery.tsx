"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/types";
import { cx } from "@/lib/format";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const go = (dir: number) => setActive((i) => (i + dir + images.length) % images.length);
  const img = images[active];

  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {/* Miniaturas */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto lg:w-20 lg:flex-col lg:overflow-visible" role="tablist" aria-label="Fotografías del producto">
        {images.map((im, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Ver foto ${i + 1} de ${images.length}`}
            onClick={() => setActive(i)}
            className={cx(
              "relative aspect-square w-16 shrink-0 overflow-hidden bg-coal transition-opacity lg:w-20",
              i === active ? "opacity-100 ring-1 ring-bone ring-offset-2 ring-offset-ink" : "opacity-50 hover:opacity-90",
            )}
          >
            <Image
              src={im.src}
              alt=""
              fill
              sizes="80px"
              className="object-cover"
              style={im.zoom ? { transform: `scale(${im.zoom})`, objectPosition: im.focus } : undefined}
            />
          </button>
        ))}
      </div>

      {/* Imagen principal */}
      <div className="group/gal relative aspect-[4/5] flex-1 overflow-hidden bg-coal">
        {images.map((im, i) => (
          <Image
            key={i}
            src={im.src}
            alt={im.alt || name}
            fill
            priority={i === 0}
            sizes="(min-width:1024px) 55vw, 100vw"
            className={cx(
              "object-cover transition-opacity duration-500",
              i === active ? "opacity-100" : "opacity-0",
            )}
            style={im.zoom ? { transform: `scale(${im.zoom})`, objectPosition: im.focus } : undefined}
          />
        ))}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center bg-ink/70 text-bone opacity-100 backdrop-blur transition-opacity hover:bg-bone hover:text-ink md:opacity-0 md:group-hover/gal:opacity-100"
            >
              <ChevronLeft size={18} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Foto siguiente"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center bg-ink/70 text-bone opacity-100 backdrop-blur transition-opacity hover:bg-bone hover:text-ink md:opacity-0 md:group-hover/gal:opacity-100"
            >
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          </>
        )}
        <span className="meta absolute bottom-3 right-3 bg-ink/80 px-2 py-1 text-bone tabular-nums">
          {String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
        <span className="sr-only" aria-live="polite">{img.alt}</span>
      </div>
    </div>
  );
}
