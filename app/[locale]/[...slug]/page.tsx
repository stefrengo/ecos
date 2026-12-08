import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegacyArticle from "@/components/LegacyArticle";
import { findMain, mainParams } from "@/lib/legacy";
import type { Locale } from "@/lib/i18n";

// Pagine, progetti e news importati dal vecchio sito, agli stessi URL:
// inglese alla radice (/slug), italiano sotto /it/ (/it/slug).
// Il middleware riscrive /slug su /it/slug: qui si risolve prima l'italiano,
// poi l'inglese.
export function generateStaticParams() {
  return (["it", "en"] as const).flatMap((locale) => mainParams().map((p) => ({ locale, ...p })));
}

export function generateMetadata({ params }: { params: { locale: Locale; slug: string[] } }): Metadata {
  const item = findMain(params.slug.join("/"));
  return item ? { title: item.title, description: item.excerpt || undefined } : {};
}

export default function LegacyPage({ params }: { params: { locale: Locale; slug: string[] } }) {
  const item = findMain(params.slug.join("/"));
  if (!item) notFound();
  return <LegacyArticle item={item} />;
}
