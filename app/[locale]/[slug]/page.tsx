import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import BlockRenderer from "@/components/cms/BlockRenderer";
import { getPage } from "@/lib/cms";
import { isLocale, localeHref, type Locale } from "@/lib/i18n";

// Pagine create dall'area admin: indirizzo /<slug>. Le pagine "fisse" del sito
// (chi-siamo, contatti…) hanno la precedenza perché sono rotte dedicate.
export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getPage(params.slug);
  return p ? { title: p.title } : {};
}

export default async function CmsPage({ params }: { params: { locale: string; slug: string } }) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "it";
  const page = await getPage(params.slug);
  if (!page) notFound();
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: localeHref(locale, "/") }, { label: page.title }]} />
      <Container className="max-w-3xl py-16 sm:py-20">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{page.title}</h1>
        <div className="mt-8"><BlockRenderer blocks={page.content} /></div>
      </Container>
    </>
  );
}
