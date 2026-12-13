import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { AddedToast } from "@/components/cart/AddedToast";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

export const metadata: Metadata = {
  title: {
    default: "SWEET MAFIA · Pokémon, sneakers, ropa y artículos hype",
    template: "%s · SWEET MAFIA",
  },
  description:
    "SWEET MAFIA: Pokémon, sneakers, ropa, accesorios, coleccionables y Zona Target, curados desde México. No es para cualquiera.",
  applicationName: "SWEET MAFIA",
  openGraph: { siteName: "SWEET MAFIA", locale: "es_MX", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#080B08",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body className="flex min-h-svh flex-col">
        <a href="#main" className="meta sr-only z-[100] bg-lime px-3 py-2 text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
          Saltar al contenido
        </a>
        <CartProvider>
          <AnnouncementBar />
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawer />
          <AddedToast />
          <WhatsAppButton />
        </CartProvider>
      </body>
    </html>
  );
}
