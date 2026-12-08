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

// Barra comune ECOS: stessa su tutti i sottositi, con link al sito principale
// e agli altri progetti. Sposta verso il basso gli elementi fissi dell'header.
function ecosBar(site) {
  const items = [["artemis", "Artemis", "/artemis/"], ["same", "SAME", "/same/"], ["msds", "MSDS", "/msds/"], ["sphere", "SPHERE", "/sphere/"], ["happy", "HAPPY", "https://ecos-europe.com/happy/"]];
  const links = items.map(([k, l, u]) => `<a href="${u}"${k === site ? ' class="on" aria-current="page"' : ""}${u.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${l}</a>`).join("");
  return `<style>#ecos-bar{position:fixed;top:0;left:0;right:0;height:36px;z-index:2147483000;background:#0F2A47;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 18px;font:600 13px/1 Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;box-sizing:border-box}#ecos-bar a{color:#fff;text-decoration:none;opacity:.8;margin-left:16px;white-space:nowrap}#ecos-bar a:hover,#ecos-bar a.on{opacity:1}#ecos-bar a.on{border-bottom:2px solid #fff;padding-bottom:2px}#ecos-bar .home{margin:0;opacity:1;font-weight:700}#ecos-bar nav{display:flex;overflow:auto}html body{padding-top:36px!important}@media(max-width:560px){#ecos-bar .home span{display:none}#ecos-bar a{margin-left:11px}}</style><div id="ecos-bar"><a class="home" href="https://www.ecos-europe.com/">&larr; <span>ECOS Europe</span></a><nav aria-label="Progetti ECOS">${links}</nav></div><script>(function(){function go(){["top-header","main-header"].forEach(function(i){var e=document.getElementById(i);if(e&&!e.dataset.eb){e.dataset.eb=1;e.style.setProperty("top",((parseFloat(getComputedStyle(e).top)||0)+36)+"px","important")}});var n=document.querySelector(".sph-nav");if(n&&!n.dataset.eb){n.dataset.eb=1;n.style.setProperty("top","36px","important")}}if(document.readyState!=="loading")setTimeout(go,50);else addEventListener("DOMContentLoaded",function(){setTimeout(go,50)});addEventListener("load",go)})()</script>`;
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
          writeFileSync(o, media(readFileSync(p, "utf8"), site).replace(/<body([^>]*)>/i, (m) => m + ecosBar(site)));
        }
      }
    };
    walk(dir);
    console.log("legacy:", site);
  }
}
