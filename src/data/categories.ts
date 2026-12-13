import type { Category } from "@/types";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const categories: Category[] = [
  {
    slug: "pokemon",
    name: "Pokémon",
    tagline: "Sobres, cartas sueltas y peluches. Atrápalos antes que el resto.",
    image: { src: u("1764654372005-512449242646"), alt: "Torre de peluches de Pokémon con una pokébola arriba" },
  },
  {
    slug: "sneakers",
    name: "Sneakers",
    tagline: "Rotación pesada. Siluetas que ya son historia.",
    image: { src: u("1689830570678-956587526e75"), alt: "Muro de tenis de colores en exhibición" },
  },
  {
    slug: "ropa",
    name: "Ropa",
    tagline: "Sudaderas, playeras y capas que hablan bajito.",
    image: { src: u("1523398002811-999ca8dec234"), alt: "Hombre con chamarra junto a una pared" },
  },
  {
    slug: "accesorios",
    name: "Accesorios",
    tagline: "Los detalles que terminan el fit.",
    image: { src: u("1660486044177-45cd45bb5e99"), alt: "Hombre con gorra y chamarra negra" },
  },
  {
    slug: "coleccionables",
    name: "Coleccionables",
    tagline: "Piezas para la repisa, no para la caja.",
    image: { src: u("1773386078251-5b2698febd18"), alt: "Figuras pequeñas de oso decorando un pilar de concreto" },
  },
  {
    slug: "zona-target",
    name: "Zona Target",
    tagline: "Exclusivos y hallazgos de Target, traídos de Estados Unidos.",
    image: { src: u("1742037770546-512c6dcec2fc"), alt: "Carrito de compras rojo dentro de una tienda" },
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
