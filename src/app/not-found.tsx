import Link from "next/link";
import { buttonClass } from "@/components/ui/ButtonLink";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[1680px] flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-10">
      <p className="meta text-lime">Error 404</p>
      <h1 className="display text-[96px] leading-[0.82] sm:text-[160px]">Esto ya<br />se agotó.</h1>
      <p className="max-w-md text-smoke">La página que buscas no existe o cambió de lugar.</p>
      <div className="flex flex-wrap gap-2">
        <Link href="/shop" className={buttonClass("solid")}>Ir a la tienda</Link>
        <Link href="/" className={buttonClass("outline")}>Inicio</Link>
      </div>
    </div>
  );
}
