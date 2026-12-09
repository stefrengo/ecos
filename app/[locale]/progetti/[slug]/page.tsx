import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/Container";
import Breadcrumb from "@/components/Breadcrumb";
import BlockRenderer from "@/components/cms/BlockRenderer";
import { StatusBadge, yearsLabel } from "@/components/cms/CmsProjectCard";
import { getProject, getPostsByProject } from "@/lib/cms";
import { isLocale, localeHref, type Locale } from "@/lib/i18n";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProject(params.slug);
  if (!p) return {};
  return { title: p.title, description: p.summary ?? undefined };
}

export default async function ProjectPage({ params }: { params: { locale: string; slug: string } }) {
  const locale: Locale = isLocale(params.locale) ? params.locale : "it";
  const it = locale === "it";
  const p = await getProject(params.slug);
  if (!p) notFound();
  const posts = await getPostsByProject(p.id);

  const facts: [string, string | null][] = [
    [it ? "Periodo" : "Period", yearsLabel(p, locale) || null],
    [it ? "Programma" : "Programme", p.program],
    [it ? "Area ECOS" : "ECOS area", p.area],
    [it ? "Ruolo di ECOS" : "ECOS role", p.ecos_role],
    [it ? "Paesi" : "Countries", p.countries.length ? p.countries.join(", ") : null],
    ["Budget", p.budget],
  ];

  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: localeHref(locale, "/") }, { label: it ? "Progetti" : "Projects", href: localeHref(locale, "/progetti") }, { label: p.title }]} />

      <section className="bg-mist">
        <Container className="grid items-center gap-10 py-14 lg:grid-cols-[1.2fr,0.8fr] lg:py-20">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <StatusBadge status={p.project_status} locale={locale} />
              {p.program && <span className="rounded-full bg-navy-light px-3 py-1 text-xs font-semibold text-navy-dark">{p.program}</span>}
              {p.themes.map((t) => <span key={t} className="rounded-full bg-mist-cool px-3 py-1 text-xs text-ink-soft">{t}</span>)}
            </div>
            <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl">{p.title}</h1>
            {p.subtitle && <p className="mt-4 text-lg text-navy">{p.subtitle}</p>}
            {p.summary && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{p.summary}</p>}
            {p.website && (
              <a href={p.website} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex rounded-full bg-orange px-6 py-3 text-[15px] font-semibold text-navy-dark hover:bg-orange-dark">
                {it ? "Sito del progetto" : "Project website"} ↗
              </a>
            )}
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl2 border border-line bg-gradient-to-br from-navy-light via-orange-light to-purple-light">
            {p.cover_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.cover_url} alt="" className="h-full w-full object-cover" />
            )}
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr,320px]">
        <div>
          <BlockRenderer blocks={p.content} />

          {p.partners.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl text-ink">{it ? "Partner" : "Partners"}</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {p.partners.map((pt, i) => (
                  <li key={i} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4">
                    {pt.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pt.logo} alt="" className="h-12 w-12 rounded object-contain" />
                    )}
                    <div>
                      {pt.url ? <a href={pt.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-navy-dark underline">{pt.name}</a> : <p className="font-semibold text-ink">{pt.name}</p>}
                      {pt.country && <p className="text-sm text-ink-soft">{pt.country}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.documents.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl text-ink">{it ? "Documenti e risultati" : "Documents and results"}</h2>
              <ul className="mt-5 divide-y divide-line rounded-xl border border-line bg-surface">
                {p.documents.map((d, i) => (
                  <li key={i}><a href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-5 py-4 text-ink hover:bg-mist-cool">
                    <span>{d.title}</span><span aria-hidden="true">↓</span></a></li>
                ))}
              </ul>
            </section>
          )}

          {p.gallery.length > 0 && (
            <section className="mt-14">
              <h2 className="font-display text-2xl text-ink">{it ? "Galleria" : "Gallery"}</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {p.gallery.map((g, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={g.url} alt={g.alt ?? ""} className="aspect-[4/3] w-full rounded-xl border border-line object-cover" loading="lazy" />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <dl className="rounded-xl2 border border-line bg-surface p-6 shadow-card">
            {facts.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="border-b border-line py-3 first:pt-0 last:border-0 last:pb-0">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{k}</dt>
                <dd className="mt-1 text-[15px] text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-xl bg-navy-light p-4 text-xs leading-relaxed text-navy-dark">
            {it ? "Cofinanziato dall'Unione europea. Le opinioni espresse sono quelle degli autori e non riflettono necessariamente quelle dell'Unione europea." : "Co-funded by the European Union. Views and opinions expressed are those of the authors only."}
          </p>
        </aside>
      </Container>

      {posts.length > 0 && (
        <section className="bg-mist-warm py-16">
          <Container>
            <h2 className="font-display text-2xl text-ink">{it ? "News dal progetto" : "Project news"}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((n) => (
                <Link key={n.id} href={localeHref(locale, `/news/${n.slug}`)} className="rounded-xl2 border border-line bg-surface p-6 hover:shadow-card">
                  <p className="text-xs text-ink-soft">{n.published_at?.slice(0, 10)}</p>
                  <h3 className="mt-2 font-display text-lg text-ink">{n.title}</h3>
                  {n.excerpt && <p className="mt-2 text-sm text-ink-soft">{n.excerpt}</p>}
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
