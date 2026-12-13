import type { Category } from "@/types";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const categories: Category[] = [
  {
    slug: "sneakers",
    name: "Sneakers",
    tagline: "Rotación pesada. Siluetas que ya son historia.",
    image: { src: u("1689830570678-956587526e75"), alt: "Muro de tenis de colores en exhibición" },
  },
  {
    slug: "streetwear",
    name: "Streetwear",
    tagline: "Hoodies, playeras y capas que hablan bajito.",
    image: { src: u("1523398002811-999ca8dec234"), alt: "Hombre con chamarra junto a una pared" },
  },
  {
    slug: "accesorios",
    name: "Accesorios",
    tagline: "Los detalles que terminan el fit.",
    image: { src: u("1660486044177-45cd45bb5e99"), alt: "Hombre con gorra y chamarra negra" },
  },
  {
    slug: "collectibles",
    name: "Collectibles",
    tagline: "Piezas para la repisa, no para la caja.",
    image: { src: u("1773386078251-5b2698febd18"), alt: "Figuras pequeñas de oso decorando un pilar de concreto" },
  },
  {
    slug: "hype-essentials",
    name: "Hype Essentials",
    tagline: "Básicos con criterio. Lo que usas todos los días.",
    image: { src: u("1562157873-818bc0726f68"), alt: "Playeras dobladas de varios colores" },
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
