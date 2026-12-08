import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import { mainNews, resolveMedia, legacyUrl } from "@/lib/legacy";
import { localeHref, type Locale } from "@/lib/i18n";

export function generateMetadata({ params }: { params: { locale: Locale } }): Metadata {
  return { title: params.locale === "it" ? "Archivio news" : "News archive" };
}

// Archivio delle news principali del vecchio sito, agli URL originali
// (inglese alla radice, italiano sotto /it/).
export default function ArchivioPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const news = mainNews(locale);
  const t = locale === "it" ? { home: "Home", news: "News", title: "Archivio news" } : { home: "Home", news: "News", title: "News archive" };
  return (
    <>
      <Breadcrumb
        items={[
          { label: t.home, href: localeHref(locale, "/") },
          { label: t.news, href: localeHref(locale, "/news") },
          { label: t.title },
        ]}
      />
      <Container className="py-14">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{t.title}</h1>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {news.map((n) => (
            <li key={n.id} className="overflow-hidden rounded-xl2 border border-line bg-surface shadow-card">
              <Link href={legacyUrl(n)} className="block">
                {n.thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={resolveMedia(n.thumb)} alt="" className="h-44 w-full object-cover" loading="lazy" />
                )}
                <div className="p-5">
                  <p className="text-xs text-ink-soft">{n.date}</p>
                  <h2 className="mt-1 font-display text-lg text-ink">{n.title}</h2>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
