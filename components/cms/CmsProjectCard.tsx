import Link from "next/link";
import type { CmsProject } from "@/lib/cms";
import { localeHref, type Locale } from "@/lib/i18n";

export function yearsLabel(p: Pick<CmsProject, "year_start" | "year_end" | "project_status">, locale: Locale = "it") {
  if (!p.year_start) return "";
  if (p.year_end && p.year_end !== p.year_start) return `${p.year_start}–${p.year_end}`;
  if (p.project_status === "active") return locale === "it" ? `${p.year_start} – oggi` : `${p.year_start} – present`;
  return String(p.year_start);
}

export function StatusBadge({ status, locale = "it" }: { status: "active" | "completed"; locale?: Locale }) {
  const active = status === "active";
  const label = active ? (locale === "it" ? "In corso" : "Ongoing") : (locale === "it" ? "Concluso" : "Completed");
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-orange-light text-orange-dark" : "bg-line text-ink-soft"}`}>
      {label}
    </span>
  );
}

export default function CmsProjectCard({ project, locale }: { project: CmsProject; locale: Locale }) {
  return (
    <Link
      href={localeHref(locale, `/progetti/${project.slug}`)}
      className="group flex h-full flex-col overflow-hidden rounded-xl2 border border-line bg-surface shadow-card transition-all hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-navy-light via-orange-light to-purple-light">
        {project.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.cover_url} alt="" className="h-full w-full object-cover" loading="lazy" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={project.project_status} locale={locale} />
          {project.year_start && <span className="text-xs font-medium text-ink-soft">{yearsLabel(project, locale)}</span>}
        </div>
        <h3 className="font-display text-xl text-ink group-hover:underline">{project.title}</h3>
        {project.subtitle && <p className="mt-1 text-sm font-medium text-navy">{project.subtitle}</p>}
        {project.summary && <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{project.summary}</p>}
        {(project.program || project.themes.length > 0) && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.program && <span className="rounded-full bg-navy-light px-2.5 py-1 text-xs text-navy-dark">{project.program}</span>}
            {project.themes.slice(0, 3).map((t) => (
              <span key={t} className="rounded-full bg-mist-cool px-2.5 py-1 text-xs text-ink-soft">{t}</span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
