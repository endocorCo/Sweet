import Link from "next/link";

const brands = ["Jordan", "Nike", "adidas", "New Balance", "Fear of God Essentials", "Carhartt WIP", "New Era", "BAPE", "Medicom Toy", "SWEET MAFIA"];

export function BrandBar() {
  return (
    <section aria-label="Marcas" className="border-b border-line">
      <ul className="no-scrollbar mx-auto flex max-w-[1680px] overflow-x-auto">
        {brands.map((b) => (
          <li key={b} className="shrink-0 border-r border-line last:border-r-0">
            <Link
              href={`/shop?brand=${encodeURIComponent(b)}`}
              className="display-md block whitespace-nowrap px-6 py-5 text-xl text-bone/45 transition-colors hover:bg-bone hover:text-ink lg:px-8"
            >
              {b}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
