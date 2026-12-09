/** @type {import('next').NextConfig} */
import { readdirSync, readFileSync, existsSync } from "node:fs";

// Sottositi copiati fedelmente (Artemis, SAME, MSDS, Sphere): pagine HTML statiche
// generate da scripts/build-legacy.mjs in public/_legacy, esposte agli URL originali.
function legacyRewrites() {
  const root = "content/static-sites";
  if (!existsSync(root)) return [];
  const out = [];
  for (const site of readdirSync(root)) {
    const f = `${root}/${site}/_routes.json`;
    if (!existsSync(f)) continue;
    for (const route of JSON.parse(readFileSync(f, "utf8"))) {
      const rel = route.replace(new RegExp(`^/${site}/?`), "").replace(/\/$/, "") || "index";
      const source = route.replace(/\/$/, "") || "/";
      out.push({ source, destination: `/_legacy/${site}/${rel}.html` });
    }
  }
  return out;
}

const nextConfig = {
  reactStrictMode: true,
  distDir: process.env.ECOS_BUILD_VERIFY || ".next",
  async rewrites() {
    return { beforeFiles: legacyRewrites() };
  },
  async redirects() {
    // Pagine rimosse con la ristrutturazione secondo i documenti di Valerio.
    // Non permanenti (301) finché la struttura non è confermata.
    const map = [
      ["/erasmus", "/formazione-mobilita-europea"],
      ["/network", "/chi-siamo#reti"],
      ["/partnership", "/contatti"],
      ["/eventi", "/news"],
      ["/laboratori/:slug*", "/"],
      ["/laboratori", "/"],
      ["/pubblicazioni/:slug*", "/"],
      ["/pubblicazioni", "/"],
      ["/lavora-con-noi", "/contatti"],
    ];
    return map.flatMap(([source, destination]) => [
      { source, destination, permanent: false },
      { source: `/en${source}`, destination: `/en${destination}`, permanent: false },
    ]);
  },
  images: {
    // NOTA: in produzione sostituire con i domini reali del CMS/DAM utilizzato per le immagini.
    // images.pexels.com: foto stock gratuite (licenza Pexels, nessuna attribuzione
    // richiesta) usate come placeholder editoriali finché non ci saranno foto reali ECOS.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      {
        // Immagini caricate dall'area admin (Supabase Storage)
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default nextConfig;
