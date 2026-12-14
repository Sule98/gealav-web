/** @type {import('next').NextConfig} */
const nextConfig = {
  // PGlite trae su propio WebAssembly: se carga desde node_modules en lugar de empaquetarse.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Las migraciones se aplican al conectar, así que deben viajar con el servidor.
  outputFileTracingIncludes: { "/**/*": ["./drizzle/**/*"] },
  images: {
    // Fotos de noticias guardadas en Vercel Blob.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  experimental: {
    // El navegador reduce las fotos antes de subirlas; este límite deja margen para una foto grande.
    serverActions: { bodySizeLimit: "8mb" },
  },
};

export default nextConfig;
