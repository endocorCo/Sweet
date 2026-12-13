# SWEET MAFIA · E-commerce streetwear & hype store

Tienda en línea construida con **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** y **Lucide**.

> Sitio de demostración. Productos, precios e inventario son ficticios. No se procesa ningún pago.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:3000
```

Producción:

```bash
npm run build
npm start
```

Versión estática (sin servidor, útil para hosting simple):

```bash
npm run export     # genera /out
```

Requisitos: Node 20 o superior. Las fotografías se cargan desde el CDN de Unsplash, así que necesitas conexión a internet al navegar el sitio.

## Rutas

| Ruta | Qué es |
| --- | --- |
| `/` | Home: hero editorial, Shop by category, Featured drops, manifiesto, Latest drops |
| `/shop` | Catálogo completo con búsqueda, filtros (categoría, marca, precio, disponibilidad) y orden |
| `/shop/[category]` | Catálogo por categoría: sneakers, streetwear, accesorios, collectibles, hype-essentials |
| `/product/[slug]` | Ficha de producto con galería, talla, color, cantidad y ADD TO CART |
| `/cart` | Carrito completo |
| `/checkout` | Checkout de demostración con validación |
| `/checkout/confirmacion` | Confirmación del pedido demo (sin cobro) |
| `/novedades` | Drops numerados y recién llegados |
| `/info/[slug]` | About us, Contact, Shipping & Returns, FAQ |

Los filtros del catálogo viven en la URL (`/shop?brand=Nike&price=1000-3000&sort=price-asc`), así que se pueden compartir y sobreviven a una recarga.

## Estructura

```
src/
  app/                    Rutas (App Router)
  components/
    brand/                Logotipo y monograma (SVG, heredan currentColor)
    cart/                 CartProvider (estado + localStorage), drawer, toast, página de carrito
    checkout/             Checkout y confirmación
    home/                 Secciones de la home
    layout/               Header, menú móvil, buscador, footer, newsletter
    product/              Tarjeta, galería, panel de compra, guía de tallas
    shop/                 Vista de catálogo con filtros
    ui/                   Primitivas (botones, stepper, acordeón, etiquetas)
  data/                   Catálogo demo, categorías, drops, páginas informativas
  lib/
    catalog.ts            Filtros, búsqueda, orden y disponibilidad (funciones puras)
    checkout.ts           Métodos y costos de envío, estados de México
    format.ts             Formato MXN y fechas
    image-loader.ts       Loader de imágenes para el CDN
    payments/             Proveedor de pagos intercambiable (demo hoy; Stripe / Mercado Pago después)
    repositories/         Capa de acceso a datos (hoy memoria, mañana base de datos)
  types/                  Tipos de dominio (Product, CartLine, Drop...)
```

## Carrito

* Estado global con `useReducer` en `CartProvider`, persistido en `localStorage` (`sweet-mafia:cart:v1`) y sincronizado entre pestañas.
* Cada línea se identifica por `producto + talla + color`, así que la misma prenda en dos tallas son dos líneas distintas.
* Las cantidades nunca superan el stock de la talla elegida.
* El contador del header, el subtotal y el total se recalculan solos.

## Identidad

* Logotipo: Archivo extra condensado (wdth 62, peso 900) convertido a trazos, con el **corte diagonal** que atraviesa todas las letras. Componente `<Wordmark />`.
* Monograma: `SM` con el mismo corte y una línea verde brillante dentro. Componente `<Monogram />` y favicon en `src/app/icon.svg`.
* Paleta: negro `#080B08`, gris `#191D1A`, verde oscuro `#123D29`, verde `#176B43`, acento `#A3E635`, blanco cálido `#F4F4EF`. Definida como tokens en `src/app/globals.css`.
* Tipografía: Archivo Variable (display condensado y texto) y JetBrains Mono (precios, etiquetas, metadatos). Ambas se sirven desde el propio proyecto vía Fontsource.

## Siguientes integraciones (la arquitectura ya está preparada)

**Pasarela de pago.** Ver `src/lib/payments/index.ts`. Crear `src/app/api/checkout/route.ts`, recalcular precios en el servidor y devolver la URL de Stripe Checkout o Mercado Pago Checkout Pro. El checkout ya entiende la respuesta `{ status: "redirect", url }`. Variables en `.env.example`.

**Base de datos e inventario.** Reemplazar el cuerpo de las funciones en `src/lib/repositories/products.ts` por consultas (Prisma o Drizzle sobre Postgres, Supabase, etc.). Los tipos de `src/types` ya mapean a tablas `products`, `product_images`, `product_variants`.

**Panel administrativo.** Agregar `src/app/admin/` protegido por autenticación que escriba en el mismo repositorio.

**Usuarios.** Auth.js o Clerk; el icono de cuenta se agrega al header cuando exista sesión.

**Órdenes y seguimiento.** Guardar la orden desde el webhook del proveedor de pago (tipo `CheckoutPayload` en `src/lib/payments/types.ts`) y crear `/cuenta/pedidos`.

## Créditos

Fotografías de [Unsplash](https://unsplash.com) bajo la licencia de Unsplash. Las marcas mencionadas pertenecen a sus dueños y se usan solo como datos de ejemplo.
