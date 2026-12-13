import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { infoPages } from "@/data/pages";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return infoPages.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = infoPages.find((x) => x.slug === slug);
  return p ? { title: p.title } : {};
}

export default async function InfoPage({ params }: Params) {
  const { slug } = await params;
  const page = infoPages.find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-[1680px] px-4 sm:px-6 lg:px-10">
      <header className="border-b border-line pb-8 pt-10 md:pt-14">
        <p className="meta text-smoke">{page.kicker}</p>
        <h1 className="display mt-3 text-[64px] sm:text-8xl lg:text-[150px]">{page.title}</h1>
      </header>
      <div className="pt-12">{page.body}</div>
    </div>
  );
}
