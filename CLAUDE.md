# SWEET MAFIA

Tienda e-commerce de streetwear y hype (demo). Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide.

```bash
npm run dev        # http://localhost:3000
npm run build      # verificar antes de hacer commit
npm run typecheck
npm run export     # versión estática en /out
```

## Reglas de marca (obligatorias)

### Color
- Usa **solo** la paleta definida en `src/app/globals.css` (`@theme`): `ink`, `coal`, `coal-2`, `forest`, `mafia`, `lime`, `bone`, `smoke`, `line`, `line-strong`, `danger`.
- Usa las clases de Tailwind (`bg-ink`, `text-bone`, `border-line`...) o `var(--color-*)`. Nada de hex sueltos, colores por defecto de Tailwind (`red-500`, `gray-800`...) ni colores nuevos.
- Se permite opacidad sobre los tokens (`text-bone/80`).
- Si de verdad hace falta un color nuevo, se agrega primero como token en `globals.css` y se consulta antes.

### Tipografía
- Solo **Archivo Variable** (`font-sans`; display condensado con `.display` / `.display-md`) y **JetBrains Mono Variable** (`font-mono`; precios, etiquetas y metadatos con `.meta`).
- Ambas se sirven con Fontsource. No agregues otras fuentes ni Google Fonts.

### Forma y estilo
- **Sin bordes redondeados.** El tema anula todos los radios (`--radius-*: initial`). No uses `rounded`, `rounded-md`, etc., ni `border-radius` en CSS. Única excepción existente: `rounded-full` en los indicadores tipo radio de `CheckoutView.tsx`; no lo extiendas a botones, tarjetas, imágenes ni inputs.
- **Sin degradados.** Nada de `bg-gradient-*`, `linear-gradient`/`radial-gradient` decorativos ni overlays con degradado. (El `linear-gradient(currentColor, currentColor)` de `.link-underline` es una línea sólida, no un degradado, y se queda.)
- **Sin emojis**: ni en la UI, ni en los datos, ni en el código, ni en los textos. Usa iconos de Lucide.

### Precios
- En **MXN** y como **enteros** (sin centavos) en los datos: `price: 6299`, nunca `6299.00` ni strings.
- Muéstralos siempre con `formatPrice` / `formatPriceShort` de `src/lib/format.ts` (`$6,299 MXN`). No formatees a mano.

### Catálogo de demostración
- El catálogo es ficticio y debe seguir marcado como demostración: barra de anuncio (`AnnouncementBar`), footer, FAQ y About ya lo dicen. No quites esos avisos.
- Productos, precios e inventario nuevos también son de demo. Pagos: proveedor en `src/lib/payments`. Con `NEXT_PUBLIC_PAYMENT_PROVIDER=mercadopago` y `MERCADOPAGO_ACCESS_TOKEN` (variables de Vercel, nunca en el código) se cobra de verdad con Mercado Pago Checkout Pro vía `src/app/api/checkout/route.ts`, que recalcula precios y stock en el servidor. Sin esas variables el checkout queda en modo `demo`.
- Inventario y pedidos: Redis (Upstash, variables `KV_REST_API_URL` y `KV_REST_API_TOKEN`). La cantidad inicial de cada producto es `stock` / `sizes[].stock` en `products.ts`; `src/lib/inventory.ts` guarda las piezas que quedan y las descuenta cuando el webhook `src/app/api/mercadopago/webhook` recibe un pago aprobado. Cambiar el número en `products.ts` resurte (reinicia el inventario en vivo a ese número). Los pedidos se guardan en `src/lib/orders.ts` y se ven en `/admin` (contraseña `ADMIN_PASSWORD`).
- Las imágenes vienen de Unsplash (`images.unsplash.com/photo-<id>`) mediante el helper `u()` de cada archivo en `src/data` y el loader `src/lib/image-loader.ts`. Verifica que cualquier URL nueva responda 200.

## Estructura

```
src/
  app/                    Rutas (App Router): /, /shop, /shop/[category], /product/[slug],
                          /cart, /checkout, /checkout/confirmacion, /novedades, /info/[slug]
                          globals.css = tokens de diseño; icon.svg = favicon (monograma)
  components/
    brand/                Wordmark y monograma en SVG (paths.ts), heredan currentColor
    cart/                 CartProvider (useReducer + localStorage), drawer, toast, página de carrito
    checkout/             Formulario de checkout y confirmación
    home/                 Secciones de la home (Hero, CategoryMosaic, drops, Manifesto...)
    layout/               Header, menú móvil, buscador, footer, newsletter, contacto, nav
    product/              Tarjeta, galería, panel de compra, guía de tallas
    shop/                 Catálogo con filtros en la URL y skeleton
    ui/                   Primitivas: ButtonLink, QuantityStepper, Accordion, Tag, SectionHeading
  data/                   Catálogo demo (products, categories, drops) y páginas informativas
  lib/
    catalog.ts            Filtros, búsqueda, orden y disponibilidad (funciones puras)
    checkout.ts           Envíos y estados de México
    format.ts             Formato MXN, fechas y cx()
    image-loader.ts       Loader de imágenes para el CDN
    payments/             Proveedor de pago: demo o Mercado Pago (ruta src/app/api/checkout)
    repositories/         Acceso a datos (hoy en memoria; mañana base de datos)
  types/                  Tipos de dominio (Product, CartLine, Drop...)
tools/glyphs.py           Script para convertir texto de Archivo a paths SVG (logotipo)
.env.example              Variables para pagos y base de datos futuras
```

## Convenciones
- Acceso a productos siempre a través de `src/lib/repositories/products.ts`, no importando `src/data` directo desde componentes nuevos.
- Los filtros del catálogo viven en la URL; mantenlos compartibles.
- Todos los textos de la UI van en español (botones, títulos, etiquetas, menú). Se quedan en inglés solo nombres de marcas y modelos de producto.
- Secciones de la tienda: Pokémon, Sneakers, Ropa, Accesorios, Coleccionables y Zona Target (`src/data/categories.ts`).
