// Genera public/_legacy/<sito>/ dai contenuti in content/static-sites/<sito>/:
// pagine HTML (sottositi Artemis, SAME, MSDS, Sphere: copie fedeli dell'originale
// con i loro CSS) e fogli di stile. Sostituisce {{MEDIA}} con NEXT_PUBLIC_MEDIA_BASE
// (Vercel Blob) oppure, se non impostata, con il vecchio server.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from "node:fs";
import { join, dirname } from "node:path";

const SRC = "content/static-sites";
const OUT = "public/_legacy";
const base = (process.env.NEXT_PUBLIC_MEDIA_BASE || "").replace(/\/$/, "");

function media(text, site) {
  return text.replace(/\{\{MEDIA\}\}\/([a-z]+)\/([^\s"'<>)]+)/g, (_m, s, rest) => {
    if (base) return `${base}/${s}/${rest}`;
    const root = s === "main" ? "https://www.ecos-europe.com" : `https://www.ecos-europe.com/${s}`;
    return rest.startsWith("gallery/") ? `${root}/wp-content/gallery/${rest.slice(8)}` : `${root}/wp-content/uploads/${rest}`;
  });
}

function fixCss(css, site) {
  css = css
    .replace(/(?:https?:)?\/\/(?:www\.)?ecos-europe\.com\/(?:artemis|same|msds|sphere)\/wp-content\/themes\/Divi\//g, "/_legacy/divi/")
    .replace(/(?:https?:)?\/\/(?:www\.)?ecos-europe\.com\/(?:artemis|same|msds|sphere)\/wp-content\/themes\/([a-z0-9-]+)\//g, `/_legacy/${site}/theme/$1/`)
    .replace(/(?:https?:)?\/\/(?:www\.)?ecos-europe\.com\/(?:artemis|same|msds|sphere)\/wp-content\/uploads\/([^\s"')]+)/g, (_m, p) =>
      "{{MEDIA}}/" + site + "/" + p.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "")
    )
    .replace(/url\((['"]?)(core|includes|images)\//g, "url($1/_legacy/divi/$2/");
  return media(css, site);
}

if (existsSync(SRC)) {
  for (const site of readdirSync(SRC)) {
    const dir = join(SRC, site);
    if (!statSync(dir).isDirectory()) continue;
    rmSync(join(OUT, site), { recursive: true, force: true });
    const walk = (d, rel = "") => {
      for (const e of readdirSync(d)) {
        const p = join(d, e);
        const r = rel ? `${rel}/${e}` : e;
        if (statSync(p).isDirectory()) {
          if (e === "_css") {
            for (const f of readdirSync(p)) {
              const o = join(OUT, site, "css", f);
              mkdirSync(dirname(o), { recursive: true });
              writeFileSync(o, fixCss(readFileSync(join(p, f), "utf8"), site));
            }
          } else if (e === "_theme") {
            // asset del tema (font/immagini): copiati così come sono
            const copy = (s, t) => {
              mkdirSync(t, { recursive: true });
              for (const x of readdirSync(s)) {
                const sp = join(s, x);
                if (statSync(sp).isDirectory()) copy(sp, join(t, x));
                else writeFileSync(join(t, x), readFileSync(sp));
              }
            };
            copy(p, join(OUT, site, "theme"));
          } else walk(p, r);
        } else if (e.endsWith(".html")) {
          const o = join(OUT, site, r);
          mkdirSync(dirname(o), { recursive: true });
          writeFileSync(o, media(readFileSync(p, "utf8"), site));
        }
      }
    };
    walk(dir);
    console.log("legacy:", site);
  }
}
