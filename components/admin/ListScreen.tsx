"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { deleteRow } from "@/lib/adminSave";
import { Btn, Input, Notice } from "./ui";

type Row = Record<string, unknown> & { id: string; title: string; slug: string; status: "draft" | "published"; updated_at: string };
export type Kind = "posts" | "pages" | "projects";

const CFG = {
  posts: { label: "News", base: "/admin/news", pub: (s: string) => `/news/${s}`, cols: ["Categoria", "Data"] },
  pages: { label: "Pagine", base: "/admin/pages", pub: (s: string) => `/${s}`, cols: ["Indirizzo", "Aggiornata"] },
  projects: { label: "Progetti", base: "/admin/projects", pub: (s: string) => `/progetti/${s}`, cols: ["Programma", "Periodo"] },
} as const;

const fmt = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("it-IT") : "—");

export default function ListScreen({ kind, isAdmin }: { kind: Kind; isAdmin: boolean }) {
  const c = CFG[kind];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [tab, setTab] = useState<"all" | "published" | "draft">("all");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabaseBrowser().from(kind).select("*").order("updated_at", { ascending: false }).limit(500);
    if (error) setMsg({ kind: "error", text: error.message }); else setRows((data ?? []) as Row[]);
  }, [kind]);
  useEffect(() => { load(); }, [load]);

  const count = (s: string) => (rows ?? []).filter((r) => s === "all" || r.status === s).length;
  const shown = (rows ?? []).filter((r) => (tab === "all" || r.status === tab) && r.title.toLowerCase().includes(q.toLowerCase()));
  const del = async (r: Row) => {
    if (!window.confirm(`Eliminare definitivamente “${r.title}”?`)) return;
    const e = await deleteRow(kind, r.id);
    if (e) setMsg({ kind: "error", text: e }); else { setMsg({ kind: "ok", text: "Elemento eliminato." }); load(); }
  };
  const col = (r: Row): [string, string] => {
    if (kind === "posts") return [String(r.category ?? "—"), fmt(r.published_at as string | null)];
    if (kind === "pages") return [`/${r.slug}`, fmt(r.updated_at)];
    const a = r.year_start as number | null, b = r.year_end as number | null;
    return [String(r.program ?? "—"), a ? (b && b !== a ? `${a}–${b}` : r.project_status === "active" ? `${a} – oggi` : String(a)) : "—"];
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h1 className="text-[23px] font-normal text-ink">{c.label}</h1>
        <Link href={`${c.base}/new`} className="rounded border border-navy px-3 py-1 text-[13px] font-semibold text-navy hover:bg-navy-light">Aggiungi nuovo</Link>
      </div>
      {msg && <div className="mb-3"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <ul className="flex gap-3">
          {([["all", "Tutti"], ["published", "Pubblicati"], ["draft", "Bozze"]] as const).map(([k, l]) => (
            <li key={k}><button type="button" onClick={() => setTab(k)} className={tab === k ? "font-semibold text-ink" : "text-navy hover:underline"}>{l} <span className="text-ink-soft">({count(k)})</span></button></li>
          ))}
        </ul>
        <div className="w-60"><Input type="search" aria-label="Cerca" placeholder="Cerca per titolo" value={q} onChange={(e) => setQ(e.target.value)} className="!py-1" /></div>
      </div>
      <div className="overflow-x-auto rounded border border-[#c3c4c7] bg-white">
        <table className="w-full text-left text-[14px]">
          <thead><tr className="border-b border-[#c3c4c7] text-[13px] text-ink">
            <th className="px-4 py-2.5 font-semibold">Titolo</th>
            <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">{c.cols[0]}</th>
            <th className="hidden px-4 py-2.5 font-semibold md:table-cell">{c.cols[1]}</th>
            <th className="px-4 py-2.5 font-semibold">Stato</th>
          </tr></thead>
          <tbody>
            {rows === null && <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-soft">Caricamento…</td></tr>}
            {rows && shown.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-ink-soft">Nessun elemento. <Link className="text-navy underline" href={`${c.base}/new`}>Crea il primo</Link>.</td></tr>}
            {shown.map((r, i) => {
              const [a, b] = col(r);
              return (
                <tr key={r.id} className={`group border-b border-[#f0f0f1] ${i % 2 ? "bg-[#f6f7f7]" : ""}`}>
                  <td className="px-4 py-3 align-top">
                    <Link href={`${c.base}/${r.id}`} className="font-semibold text-navy hover:underline">{r.title || "(senza titolo)"}</Link>
                    <div className="mt-1 flex gap-2 text-[12px] opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                      <Link href={`${c.base}/${r.id}`} className="text-navy hover:underline">Modifica</Link>
                      {r.status === "published" && <><span aria-hidden="true">|</span><a href={c.pub(r.slug)} target="_blank" rel="noopener noreferrer" className="text-navy hover:underline">Visualizza</a></>}
                      {isAdmin && <><span aria-hidden="true">|</span><Btn variant="link" className="!text-[12px] !text-[#b32d2e]" onClick={() => del(r)}>Elimina</Btn></>}
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 align-top text-ink-soft sm:table-cell">{a}</td>
                  <td className="hidden px-4 py-3 align-top text-ink-soft md:table-cell">{b}</td>
                  <td className="px-4 py-3 align-top"><span className={`rounded px-2 py-0.5 text-xs font-semibold ${r.status === "published" ? "bg-[#e6f4ea] text-[#137333]" : "bg-[#fef7e0] text-[#8a5a00]"}`}>{r.status === "published" ? "Pubblicato" : "Bozza"}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
