import main from "@/content/legacy/main.json";
import sphere from "@/content/legacy/sphere.json";
import same from "@/content/legacy/same.json";
import msds from "@/content/legacy/msds.json";

// Contenuti importati dal vecchio WordPress (backup 8/12/2026): news
// selezionate, pagine e progetti del sito principale, più i sottositi
// Sphere, SAME e MSDS. Gli URL restano identici a quelli di ecos-europe.com.
// Le immagini/PDF sono segnaposto {{MEDIA}}/<sito>/<percorso>, risolti da
// resolveMedia(): su Vercel Blob se NEXT_PUBLIC_MEDIA_BASE è impostata,
// altrimenti sul vecchio server (finché è online).

export type LegacyItem = {
  id: string;
  type: "post" | "page" | "project";
  lang: string;
  site: string;
  path: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  cats: string;
  thumb: string;
  html: string;
};

const sites: Record<string, LegacyItem[]> = {
  main: main as LegacyItem[],
  sphere: sphere as LegacyItem[],
  same: same as LegacyItem[],
  msds: msds as LegacyItem[],
};

export function resolveMedia(s: string): string {
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE;
  return s.replace(/\{\{MEDIA\}\}\/([a-z]+)\/([^\s"'<>)]+)/g, (_m, site: string, rest: string) => {
    if (base) return `${base.replace(/\/$/, "")}/${site}/${rest}`;
    const root = site === "main" ? "https://www.ecos-europe.com" : `https://www.ecos-europe.com/${site}`;
    if (rest.startsWith("gallery/")) return `${root}/wp-content/gallery/${rest.slice(8)}`;
    return `${root}/wp-content/uploads/${rest}`;
  });
}

// Link interni al vecchio dominio -> relativi.
export function renderHtml(html: string): string {
  return resolveMedia(html).replace(/https?:\/\/(?:www\.)?ecos-europe\.com\/(?!wp-content)/g, "/");
}

export function siteItems(site: string): LegacyItem[] {
  return sites[site] ?? [];
}

// Path principale: lang "it" sotto /it/, "en" alla radice (come sul vecchio sito).
export function findMain(path: string): LegacyItem | undefined {
  const items = sites.main;
  return (
    items.find((i) => i.lang === "it" && i.path.replace(/^it\//, "") === path) ??
    items.find((i) => i.lang !== "it" && i.path === path)
  );
}

export function mainParams(): { slug: string[] }[] {
  const seen = new Set<string>();
  const out: { slug: string[] }[] = [];
  for (const i of sites.main) {
    const p = i.lang === "it" ? i.path.replace(/^it\//, "") : i.path;
    if (!p || seen.has(p)) continue;
    seen.add(p);
    out.push({ slug: p.split("/") });
  }
  return out;
}

export function mainNews(lang: string): LegacyItem[] {
  return sites.main
    .filter((i) => i.type === "post" && (lang === "it" ? i.lang === "it" : i.lang !== "it"))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function legacyUrl(i: LegacyItem): string {
  return i.lang === "it" ? `/${i.path}` : `/${i.path}`;
}

export function findInSite(site: string, path: string): LegacyItem | undefined {
  return sites[site]?.find((i) => i.path === path);
}

export function siteParams(site: string): { slug?: string[] }[] {
  return [{ slug: [] }, ...sites[site].map((i) => ({ slug: i.path.split("/") }))];
}

export function siteNav(site: string): LegacyItem[] {
  return sites[site].filter((i) => i.type === "page" && !i.path.includes("/"));
}
