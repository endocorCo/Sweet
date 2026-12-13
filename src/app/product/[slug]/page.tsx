import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProducts, getCategory, getProductBySlug, getRelatedProducts } from "@/lib/repositories/products";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductCard } from "@/components/product/ProductCard";
import { SizeGuide } from "@/components/product/SizeGuide";
import { Accordion } from "@/components/ui/Accordion";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { formatDate } from "@/lib/format";

/** Las existencias se refrescan cada minuto (y al instante cuando se aprueba un pago). */
export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.description.slice(0, 155),
    openGraph: { images: [{ url: `${p.images[0].src}?w=1200&q=80&auto=format&fit=crop` }] },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const category = getCategory(product.category)!;
  const related = await getRelatedProducts(product, 4);

  return (
    <>
      <div className="mx-auto max-w-[1680px] px-4 pt-6 sm:px-6 lg:px-10">
        <nav aria-label="Ruta" className="meta text-smoke">
          <Link href="/" className="hover:text-bone">Inicio</Link> / <Link href="/shop" className="hover:text-bone">Tienda</Link> /{" "}
          <Link href={`/shop/${category.slug}`} className="hover:text-bone">{category.name}</Link> / <span className="text-bone">{product.shortName ?? product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center gap-3">
                <Link href={`/shop?brand=${encodeURIComponent(product.brand)}`} className="meta link-underline text-bone">{product.brand}</Link>
                <span className="meta text-smoke">/</span>
                <Link href={`/shop/${category.slug}`} className="meta link-underline text-smoke hover:text-bone">{category.name}</Link>
                {product.tag && <Tag tag={product.tag} className="ml-auto" />}
              </div>
              <h1 className="display-md mt-4 text-[40px] sm:text-5xl xl:text-[58px]">{product.name}</h1>
              <p className="meta mt-3 text-smoke">SKU {product.sku} · Lanzamiento {formatDate(product.releasedAt)}</p>

              <div className="mt-6">
                <ProductPurchase product={product} />
              </div>

              <div className="mt-8 border-t border-line">
                <Accordion title="Descripción" defaultOpen>
                  <p>{product.description}</p>
                </Accordion>
                <Accordion title="Detalles del producto">
                  <ul className="space-y-1.5">
                    {product.details.map((d) => (
                      <li key={d} className="flex gap-3"><span className="mt-2 h-1 w-1 shrink-0 bg-lime" />{d}</li>
                    ))}
                  </ul>
                </Accordion>
                {product.sizeGuide && (
                  <Accordion title="Guía de tallas">
                    <SizeGuide type={product.sizeGuide} />
                  </Accordion>
                )}
                <Accordion title="Envíos y devoluciones">
                  <p>Envío estándar de 3 a 5 días hábiles a todo México, gratis desde $3,000 MXN. Express de 1 a 2 días. Cambios dentro de 15 días si el producto está sin uso y con etiquetas.</p>
                  <Link href="/info/envios-y-devoluciones" className="meta link-underline mt-3 inline-block text-bone">Política completa</Link>
                </Accordion>
              </div>
              <p className="meta mt-5 leading-relaxed text-smoke">
                Producto de demostración. Precio, inventario y disponibilidad son ficticios y no representan una oferta real.
              </p>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1680px] px-4 pt-24 sm:px-6 lg:px-10">
          <SectionHeading title="Combínalo con" href={`/shop/${category.slug}`} hrefLabel={`Más ${category.name}`} />
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-4 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </>
  );
}
