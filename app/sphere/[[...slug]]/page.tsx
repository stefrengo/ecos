import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import LegacyArticle from "@/components/LegacyArticle";
import { findInSite, siteItems, siteParams } from "@/lib/legacy";

const SITE = "sphere";

export function generateStaticParams() {
  return siteParams(SITE);
}

export function generateMetadata({ params }: { params: { slug?: string[] } }): Metadata {
  const item = findInSite(SITE, (params.slug ?? []).join("/"));
  return item ? { title: item.title } : { title: SITE.toUpperCase() };
}

export default function Page({ params }: { params: { slug?: string[] } }) {
  const path = (params.slug ?? []).join("/");
  if (path === "") {
    // Home del sottosito: pagina "home" se esiste, altrimenti elenco.
    const home = siteItems(SITE).find((i) => i.type === "page" && /^(home|home-page|sphere|${SITE}-project|front-page)/.test(i.slug));
    if (home) return <LegacyArticle item={home} />;
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="font-display text-3xl text-ink">{SITE.toUpperCase()}</h1>
        <ul className="mt-6 space-y-2">
          {siteItems(SITE).map((i) => (
            <li key={i.id}><Link className="underline" href={`/${SITE}/${i.path}`}>{i.title}</Link></li>
          ))}
        </ul>
      </div>
    );
  }
  const item = findInSite(SITE, path);
  if (!item) notFound();
  return <LegacyArticle item={item} />;
}
