"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { CmsProject } from "@/lib/cms";
import type { Locale } from "@/lib/i18n";
import CmsProjectCard from "./CmsProjectCard";

const T = {
  it: { search: "Cerca un progetto", ph: "Cerca per titolo o parola chiave", program: "Programma UE", year: "Anno", status: "Stato", theme: "Tema", active: "In corso", completed: "Concluso", reset: "Azzera filtri", none: "Nessun progetto trovato", none2: "Prova a cambiare la ricerca o a rimuovere qualche filtro.", empty: "I progetti saranno pubblicati qui a breve.", count: (n: number) => `${n} ${n === 1 ? "progetto" : "progetti"}` },
  en: { search: "Search projects", ph: "Search by title or keyword", program: "EU programme", year: "Year", status: "Status", theme: "Theme", active: "Ongoing", completed: "Completed", reset: "Clear filters", none: "No projects found", none2: "Try changing your search or removing a filter.", empty: "Projects will be published here soon.", count: (n: number) => `${n} ${n === 1 ? "project" : "projects"}` },
};

function inYear(p: CmsProject, y: number) {
  if (!p.year_start) return false;
  const end = p.year_end ?? (p.project_status === "active" ? new Date().getFullYear() : p.year_start);
  return y >= p.year_start && y <= end;
}

export default function ProjectsExplorer({ projects, locale }: { projects: CmsProject[]; locale: Locale }) {
  const t = T[locale];
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const q = sp.get("q") ?? "";
  const program = sp.get("programma") ?? "";
  const year = sp.get("anno") ?? "";
  const status = sp.get("stato") ?? "";
  const theme = sp.get("tema") ?? "";

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value) next.set(key, value); else next.delete(key);
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
  };

  const programs = useMemo(() => Array.from(new Set(projects.map((p) => p.program).filter(Boolean) as string[])).sort(), [projects]);
  const themes = useMemo(() => Array.from(new Set(projects.flatMap((p) => p.themes))).sort(), [projects]);
  const years = useMemo(() => {
    const s = new Set<number>();
    projects.forEach((p) => { if (p.year_start) { const end = p.year_end ?? p.year_start; for (let y = p.year_start; y <= end; y++) s.add(y); } });
    return Array.from(s).sort((a, b) => b - a);
  }, [projects]);

  const filtered = projects.filter((p) => {
    const text = `${p.title} ${p.subtitle ?? ""} ${p.summary ?? ""} ${p.themes.join(" ")}`.toLowerCase();
    return (
      (!q || text.includes(q.toLowerCase())) &&
      (!program || p.program === program) &&
      (!year || inYear(p, Number(year))) &&
      (!status || p.project_status === status) &&
      (!theme || p.themes.includes(theme))
    );
  });
  const hasFilters = !!(q || program || year || status || theme);
  const sel = "rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink focus-visible:border-navy";

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor="proj-q" className="sr-only">{t.search}</label>
          <input id="proj-q" type="search" defaultValue={q} placeholder={t.ph}
            onChange={(e) => set("q", e.target.value)}
            className="w-full rounded-full border border-line bg-surface px-5 py-2.5 text-sm text-ink placeholder:text-ink-soft/70 focus-visible:border-navy" />
        </div>
        <div className="flex flex-wrap gap-3" role="group" aria-label={t.search}>
          <select aria-label={t.program} value={program} onChange={(e) => set("programma", e.target.value)} className={sel}>
            <option value="">{t.program}</option>{programs.map((v) => <option key={v}>{v}</option>)}
          </select>
          <select aria-label={t.year} value={year} onChange={(e) => set("anno", e.target.value)} className={sel}>
            <option value="">{t.year}</option>{years.map((v) => <option key={v}>{v}</option>)}
          </select>
          <select aria-label={t.status} value={status} onChange={(e) => set("stato", e.target.value)} className={sel}>
            <option value="">{t.status}</option><option value="active">{t.active}</option><option value="completed">{t.completed}</option>
          </select>
          <select aria-label={t.theme} value={theme} onChange={(e) => set("tema", e.target.value)} className={sel}>
            <option value="">{t.theme}</option>{themes.map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4 text-sm text-ink-soft" aria-live="polite">
        <span>{t.count(filtered.length)}</span>
        {hasFilters && (
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="font-semibold text-navy-dark underline">
            {t.reset}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl2 border border-dashed border-line bg-surface p-10 text-center">
          <p className="font-display text-xl text-ink">{projects.length === 0 ? t.empty : t.none}</p>
          {projects.length > 0 && <p className="mt-2 text-sm text-ink-soft">{t.none2}</p>}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => <CmsProjectCard key={p.id} project={p} locale={locale} />)}
        </div>
      )}
    </div>
  );
}
