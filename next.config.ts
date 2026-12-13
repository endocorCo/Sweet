import type { NextConfig } from "next";

/**
 * Las imágenes viven en un CDN externo (Unsplash en la demo). Usamos un loader propio
 * para pedir el tamaño exacto al CDN; al migrar a un CDN propio (Cloudinary, S3 + Imgix,
 * Vercel Blob) basta con ajustar src/lib/image-loader.ts.
 *
 * STATIC_EXPORT=1 genera una versión estática (sin servidor) útil para previsualizar.
 */
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
  },
  ...(isStatic ? { output: "export", trailingSlash: true } : {}),
};

export default nextConfig;
