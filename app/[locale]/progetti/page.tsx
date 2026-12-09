import type { Metadata } from "next";
import { Suspense } from "react";
import Container from "@/components/Container";
import Hero from "@/components/Hero";
import Breadcrumb from "@/components/Breadcrumb";
import ProjectsExplorer from "@/components/cms/ProjectsExplorer";
import { getProjects } from "@/lib/cms";
import { isLocale, localeHref, type Locale } from "@/lib/i18n";

export const revalidate = 60;

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  return params.locale === "en"
    ? { title: "Projects", description: "ECOS projects: filter by EU programme, year, status and theme." }
    : { title: "Progetti", description: "I progetti ECOS: filtra per programma UE, anno, stato e tema." };
}

export default async function ProjectsPage({ params }: { params: { locale: string } }) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "it";
  const projects = await getProjects();
  const it = locale === "it";
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: localeHref(locale, "/") }, { label: it ? "Progetti" : "Projects" }]} />
      <Hero
        compact
        eyebrow={it ? "Progetti" : "Projects"}
        title={it ? "I progetti che portiamo avanti in Europa." : "The projects we carry out across Europe."}
        subtitle={it ? "Cooperazione, formazione e inclusione sociale attraverso lo sport e la cultura." : "Cooperation, training and social inclusion through sport and culture."}
      />
      <section className="py-16 sm:py-20">
        <Container>
          <Suspense fallback={null}>
            <ProjectsExplorer projects={projects} locale={locale} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
