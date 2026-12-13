import type { Drop } from "@/types";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

/** Lanzamientos editoriales. En producción vendrían del CMS o del panel administrativo. */
export const drops: Drop[] = [
  {
    id: "d-014",
    number: "014",
    title: "Nocturno",
    subtitle: "Siluetas en negro para la ciudad después de las 11. Jordan, Dunk y nuestra MA-1.",
    date: "2026-12-12",
    image: { src: u("1783945345850-82f0b7fd38d3"), alt: "Muchos pies con distintos tenis sobre pavimento oscuro" },
    href: "/novedades#drop-014",
    productSlugs: [
      "air-jordan-1-retro-high-og-bred-toe",
      "nike-dunk-low-panda",
      "alpha-industries-ma-1-bomber-black",
      "new-era-59fifty-black-on-black",
    ],
  },
  {
    id: "d-013",
    number: "013",
    title: "Osos de colección",
    subtitle: "Be@rbricks a escala de escultura y blind boxes para empezar la colección.",
    date: "2026-12-05",
    image: { src: u("1776492909009-4e329aee08b7"), alt: "Cuadro y figuras de colección en una repisa" },
    href: "/novedades#drop-013",
    productSlugs: [
      "bearbrick-gold-hoops-400-set",
      "bearbrick-1000-shadow-edition",
      "pop-mart-designer-vinyl-blind-box",
    ],
  },
  {
    id: "d-012",
    number: "012",
    title: "Hecho en casa",
    subtitle: "La línea propia de SWEET MAFIA: heavyweight, monograma bordado y tiradas cortas.",
    date: "2026-11-28",
    image: { src: u("1777455163879-92852416eb36"), alt: "Tres gorras apiladas sobre un banco" },
    href: "/novedades#drop-012",
    productSlugs: [
      "sweet-mafia-heavyweight-hoodie-ash",
      "sweet-mafia-see-you-tomorrow-hoodie",
      "sweet-mafia-studio-runner-olive",
      "sweet-mafia-washed-dad-cap-smoke",
    ],
  },
];
