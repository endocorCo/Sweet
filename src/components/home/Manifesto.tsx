import Image from "next/image";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export function Manifesto() {
  return (
    <section className="mt-20 border-y border-line bg-forest md:mt-28">
      <div className="mx-auto grid max-w-[1680px] md:grid-cols-12">
        <div className="relative aspect-[4/3] md:col-span-5 md:aspect-auto">
          <Image
            src={u("1611955874253-78c6c3959c41")}
            alt="Hombre con chamarra café y pantalón negro"
            fill
            sizes="(min-width:768px) 42vw, 100vw"
            className="object-cover object-[50%_35%] grayscale-[35%]"
          />
        </div>
        <div className="flex flex-col justify-between gap-10 px-4 py-12 sm:px-6 md:col-span-7 md:px-12 md:py-16 lg:px-16">
          <p className="meta text-lime">Manifiesto</p>
          <p className="display max-w-3xl text-[54px] leading-[0.9] sm:text-7xl lg:text-[104px]">
            Curado,<br />no acumulado.
          </p>
          <div className="grid gap-8 border-t border-bone/20 pt-8 sm:grid-cols-3">
            {[
              ["01", "Pocas piezas", "Elegimos menos referencias para que cada una valga la pena."],
              ["02", "Lanzamientos con fecha", "Cada lanzamiento tiene número, día y fin. Sin resurtidos eternos."],
              ["03", "Casa propia", "Nuestra línea SWEET MAFIA cierra cada colección."],
            ].map(([n, t, d]) => (
              <div key={n}>
                <p className="meta text-bone/50">{n}</p>
                <p className="mt-2 text-lg font-semibold">{t}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-bone/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
