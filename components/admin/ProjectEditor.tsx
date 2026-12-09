"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { asBlocks, blocksToText, slugify, type Block } from "@/lib/blocks";
import SocialBox from "./SocialBox";
import { saveRow, deleteRow } from "@/lib/adminSave";
import BlockEditor from "./BlockEditor";
import EditorLayout from "./EditorLayout";
import PublishBox from "./PublishBox";
import MediaField from "./MediaField";
import MediaPicker from "./MediaPicker";
import { Box, Btn, Field, Input, Select, Textarea } from "./ui";

type Partner = { name: string; country?: string; logo?: string; url?: string };
type Doc = { title: string; url: string };
type Img = { url: string; alt?: string };

export type ProjectRow = {
  id: string; slug: string; title: string; subtitle: string | null; summary: string | null; content: unknown; cover_url: string | null;
  area: string | null; program: string | null; themes: string[]; project_status: "active" | "completed";
  year_start: number | null; year_end: number | null; ecos_role: string | null; countries: string[]; budget: string | null; website: string | null;
  partners: Partner[]; documents: Doc[]; gallery: Img[]; status: "draft" | "published";
};

const AREAS = ["Cooperation & Partnership", "Formazione e mobilità europea", "HAPPY Club", "Cooperazione allo sviluppo"];
const PROGRAMS = ["Erasmus+", "Erasmus+ Sport", "Horizon Europe", "Creative Europe", "CERV", "Interreg", "Altro"];
const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export default function ProjectEditor({ initial, isAdmin }: { initial: ProjectRow | null; isAdmin: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(initial?.id ?? null);
  const [f, setF] = useState({
    title: initial?.title ?? "", slug: initial?.slug ?? "", subtitle: initial?.subtitle ?? "", summary: initial?.summary ?? "",
    area: initial?.area ?? "", program: initial?.program ?? "", themes: (initial?.themes ?? []).join(", "),
    project_status: initial?.project_status ?? "active", year_start: initial?.year_start?.toString() ?? "", year_end: initial?.year_end?.toString() ?? "",
    ecos_role: initial?.ecos_role ?? "", countries: (initial?.countries ?? []).join(", "), budget: initial?.budget ?? "", website: initial?.website ?? "",
  });
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [cover, setCover] = useState<string | null>(initial?.cover_url ?? null);
  const [blocks, setBlocks] = useState<Block[]>(asBlocks(initial?.content));
  const [partners, setPartners] = useState<Partner[]>(initial?.partners ?? []);
  const [docs, setDocs] = useState<Doc[]>(initial?.documents ?? []);
  const [gallery, setGallery] = useState<Img[]>(initial?.gallery ?? []);
  const [status, setStatus] = useState<"draft" | "published">(initial?.status ?? "draft");
  const [picker, setPicker] = useState<null | { kind: "gallery" } | { kind: "logo"; i: number } | { kind: "doc"; i: number }>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const set = (k: keyof typeof f, v: string) => { setF((p) => ({ ...p, [k]: v })); setDirty(true); };

  const save = async (next: "draft" | "published") => {
    if (!f.title.trim()) return setNotice({ kind: "error", text: "Inserisci il titolo del progetto." });
    const ys = f.year_start ? Number(f.year_start) : null, ye = f.year_end ? Number(f.year_end) : null;
    if ((ys && (ys < 1990 || ys > 2100)) || (ye && (ye < 1990 || ye > 2100))) return setNotice({ kind: "error", text: "Controlla gli anni inseriti." });
    setSaving(true); setNotice(null);
    const finalSlug = slugify(f.slug || f.title);
    const r = await saveRow("projects", id, {
      title: f.title.trim(), slug: finalSlug, subtitle: f.subtitle.trim() || null, summary: f.summary.trim() || null, content: blocks, cover_url: cover,
      area: f.area || null, program: f.program.trim() || null, themes: list(f.themes), project_status: f.project_status, year_start: ys, year_end: ye,
      ecos_role: f.ecos_role || null, countries: list(f.countries), budget: f.budget.trim() || null, website: f.website.trim() || null,
      partners: partners.filter((p) => p.name.trim()), documents: docs.filter((d) => d.url.trim()), gallery, status: next,
    });
    setSaving(false);
    if (r.error || !r.id) return setNotice({ kind: "error", text: r.error ?? "Salvataggio non riuscito." });
    set("slug", finalSlug); setStatus(next); setDirty(false);
    setNotice({ kind: "ok", text: next === "published" ? "Progetto pubblicato." : "Bozza salvata." });
    if (!id) { setId(r.id); router.replace(`/admin/projects/${r.id}`); }
    router.refresh();
  };
  const del = async () => {
    if (!id || !window.confirm("Eliminare definitivamente questo progetto?")) return;
    const e = await deleteRow("projects", id);
    if (e) setNotice({ kind: "error", text: e }); else router.push("/admin/projects");
  };
  const upd = <T,>(arr: T[], i: number, patch: Partial<T>, setter: (a: T[]) => void) => { setter(arr.map((x, k) => (k === i ? { ...x, ...patch } : x))); setDirty(true); };

  return (
    <EditorLayout heading={id ? "Modifica progetto" : "Aggiungi progetto"} backHref="/admin/projects" backLabel="Tutti i progetti" notice={notice} dirty={dirty}
      side={<>
        <PublishBox status={status} saving={saving} isNew={!id} canDelete={isAdmin} onSave={save} onDelete={del} viewHref={`/progetti/${f.slug}`} />
        {id && <SocialBox kind="progetto" title={f.title} excerpt={f.summary} path={`/progetti/${f.slug}`} published={status === "published" && !dirty} cover={cover} plainText={blocksToText(blocks)} />}
        <Box title="Dati in evidenza">
          <Field label="Stato del progetto">
            <Select value={f.project_status} onChange={(e) => set("project_status", e.target.value)}>
              <option value="active">In corso</option><option value="completed">Concluso</option>
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Anno inizio"><Input type="number" value={f.year_start} onChange={(e) => set("year_start", e.target.value)} /></Field>
            <Field label="Anno fine"><Input type="number" value={f.year_end} onChange={(e) => set("year_end", e.target.value)} /></Field>
          </div>
          <Field label="Programma UE">
            <Input list="programs" value={f.program} onChange={(e) => set("program", e.target.value)} />
            <datalist id="programs">{PROGRAMS.map((p) => <option key={p} value={p} />)}</datalist>
          </Field>
          <Field label="Area ECOS">
            <Select value={f.area} onChange={(e) => set("area", e.target.value)}><option value="">—</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select>
          </Field>
          <Field label="Ruolo di ECOS">
            <Select value={f.ecos_role} onChange={(e) => set("ecos_role", e.target.value)}><option value="">—</option><option>Coordinatore</option><option>Partner</option><option>Partner associato</option></Select>
          </Field>
          <Field label="Temi" hint="separati da virgola (es. inclusione, sport, giovani)"><Input value={f.themes} onChange={(e) => set("themes", e.target.value)} /></Field>
          <Field label="Paesi" hint="separati da virgola"><Input value={f.countries} onChange={(e) => set("countries", e.target.value)} /></Field>
          <Field label="Budget (facoltativo)"><Input value={f.budget} onChange={(e) => set("budget", e.target.value)} /></Field>
          <Field label="Sito del progetto"><Input type="url" placeholder="https://…" value={f.website} onChange={(e) => set("website", e.target.value)} /></Field>
        </Box>
        <Box title="Immagine di copertina"><MediaField label="" value={cover} onChange={(u) => { setCover(u); setDirty(true); }} /></Box>
      </>}>
      <Input aria-label="Titolo" placeholder="Titolo del progetto" value={f.title} className="!py-3 font-display !text-3xl"
        onChange={(e) => { set("title", e.target.value); if (!slugTouched) setF((p) => ({ ...p, title: e.target.value, slug: slugify(e.target.value) })); }} />
      <div className="flex items-center gap-2 text-[13px] text-ink-soft">
        <span>Indirizzo: /progetti/</span>
        <Input aria-label="Slug" className="!w-72 !py-1" value={f.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
      </div>
      <Box title="Sottotitolo e riassunto">
        <Field label="Sottotitolo"><Input value={f.subtitle} onChange={(e) => set("subtitle", e.target.value)} /></Field>
        <Field label="Riassunto (2-3 righe, compare negli elenchi)"><Textarea rows={3} value={f.summary} onChange={(e) => set("summary", e.target.value)} /></Field>
      </Box>

      <p className="text-[13px] font-semibold text-ink">Descrizione (obiettivi, attività, risultati attesi, destinatari)</p>
      <BlockEditor value={blocks} onChange={(b) => { setBlocks(b); setDirty(true); }} />

      <Box title="Partner">
        {partners.map((p, i) => (
          <div key={i} className="grid gap-2 rounded border border-[#dcdcde] p-3 sm:grid-cols-[1fr,8rem,1fr,auto]">
            <Input placeholder="Nome" value={p.name} onChange={(e) => upd(partners, i, { name: e.target.value }, setPartners)} />
            <Input placeholder="Paese" value={p.country ?? ""} onChange={(e) => upd(partners, i, { country: e.target.value }, setPartners)} />
            <Input placeholder="Sito (https://…)" value={p.url ?? ""} onChange={(e) => upd(partners, i, { url: e.target.value }, setPartners)} />
            <div className="flex items-center gap-2 text-[13px]">
              <button type="button" className="text-navy underline" onClick={() => setPicker({ kind: "logo", i })}>{p.logo ? "Cambia logo" : "Logo"}</button>
              <button type="button" className="text-[#b32d2e]" aria-label="Rimuovi partner" onClick={() => { setPartners(partners.filter((_, k) => k !== i)); setDirty(true); }}>✕</button>
            </div>
          </div>
        ))}
        <Btn variant="secondary" onClick={() => { setPartners([...partners, { name: "" }]); setDirty(true); }}>Aggiungi partner</Btn>
      </Box>

      <Box title="Documenti e risultati">
        {docs.map((d, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr,1.4fr,auto]">
            <Input placeholder="Titolo del documento" value={d.title} onChange={(e) => upd(docs, i, { title: e.target.value }, setDocs)} />
            <Input placeholder="Indirizzo del file" value={d.url} onChange={(e) => upd(docs, i, { url: e.target.value }, setDocs)} />
            <div className="flex items-center gap-2 text-[13px]">
              <button type="button" className="text-navy underline" onClick={() => setPicker({ kind: "doc", i })}>Carica/Scegli</button>
              <button type="button" className="text-[#b32d2e]" aria-label="Rimuovi documento" onClick={() => { setDocs(docs.filter((_, k) => k !== i)); setDirty(true); }}>✕</button>
            </div>
          </div>
        ))}
        <Btn variant="secondary" onClick={() => { setDocs([...docs, { title: "", url: "" }]); setDirty(true); }}>Aggiungi documento</Btn>
      </Box>

      <Box title="Galleria">
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {gallery.map((g, i) => (
            <div key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.url} alt="" className="aspect-square w-full rounded object-cover" />
              <button type="button" aria-label="Rimuovi immagine" className="absolute right-1 top-1 rounded bg-white px-1.5 text-xs shadow" onClick={() => { setGallery(gallery.filter((_, k) => k !== i)); setDirty(true); }}>✕</button>
            </div>
          ))}
        </div>
        <Btn variant="secondary" onClick={() => setPicker({ kind: "gallery" })}>Aggiungi immagini</Btn>
      </Box>

      <MediaPicker
        open={!!picker}
        images={picker?.kind !== "doc"}
        multiple={picker?.kind === "gallery"}
        onClose={() => setPicker(null)}
        onPick={(items) => {
          if (!picker) return;
          if (picker.kind === "gallery") { setGallery([...gallery, ...items.map((m) => ({ url: m.url }))]); setDirty(true); }
          else if (picker.kind === "logo") upd(partners, picker.i, { logo: items[0].url }, setPartners);
          else upd(docs, picker.i, { url: items[0].url, title: docs[picker.i].title || (items[0].name ?? "") }, setDocs);
        }}
      />
    </EditorLayout>
  );
}
