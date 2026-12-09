"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { asBlocks, blocksToText, slugify, type Block } from "@/lib/blocks";
import SocialBox from "./SocialBox";
import { newsCategories } from "@/data/newsCategories";
import { supabaseBrowser } from "@/lib/supabase/client";
import { saveRow, deleteRow } from "@/lib/adminSave";
import BlockEditor from "./BlockEditor";
import EditorLayout from "./EditorLayout";
import PublishBox from "./PublishBox";
import MediaField from "./MediaField";
import { Box, Field, Input, Select, Textarea } from "./ui";

export type PostRow = {
  id: string; slug: string; title: string; excerpt: string | null; content: unknown; cover_url: string | null;
  category: string | null; tags: string[]; project_id: string | null; status: "draft" | "published"; published_at: string | null;
};

const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

export default function PostEditor({ initial, isAdmin }: { initial: PostRow | null; isAdmin: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(initial?.id ?? null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [blocks, setBlocks] = useState<Block[]>(asBlocks(initial?.content));
  const [cover, setCover] = useState<string | null>(initial?.cover_url ?? null);
  const [category, setCategory] = useState(initial?.category ?? "generale");
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [projectId, setProjectId] = useState(initial?.project_id ?? "");
  const [publishedAt, setPublishedAt] = useState(toLocal(initial?.published_at ?? null));
  const [status, setStatus] = useState<"draft" | "published">(initial?.status ?? "draft");
  const [projects, setProjects] = useState<{ id: string; title: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const touch = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); };

  useEffect(() => { supabaseBrowser().from("projects").select("id,title").order("title").then(({ data }: { data: { id: string; title: string }[] | null }) => setProjects(data ?? [])); }, []);

  const save = async (next: "draft" | "published") => {
    if (!title.trim()) { setNotice({ kind: "error", text: "Inserisci un titolo." }); return; }
    setSaving(true); setNotice(null);
    const finalSlug = slugify(slug || title);
    const pub = next === "published" ? (publishedAt ? new Date(publishedAt).toISOString() : initial?.published_at ?? new Date().toISOString()) : initial?.published_at ?? null;
    const r = await saveRow("posts", id, {
      title: title.trim(), slug: finalSlug, excerpt: excerpt.trim() || null, content: blocks, cover_url: cover, category,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean), project_id: projectId || null, status: next, published_at: pub,
    });
    setSaving(false);
    if (r.error || !r.id) { setNotice({ kind: "error", text: r.error ?? "Salvataggio non riuscito." }); return; }
    setSlug(finalSlug); setStatus(next); setDirty(false);
    setNotice({ kind: "ok", text: next === "published" ? "News pubblicata." : "Bozza salvata." });
    if (!id) { setId(r.id); router.replace(`/admin/news/${r.id}`); }
    router.refresh();
  };
  const del = async () => {
    if (!id || !window.confirm("Eliminare definitivamente questa news?")) return;
    const e = await deleteRow("posts", id);
    if (e) setNotice({ kind: "error", text: e }); else router.push("/admin/news");
  };

  return (
    <EditorLayout heading={id ? "Modifica news" : "Aggiungi news"} backHref="/admin/news" backLabel="Tutte le news" notice={notice} dirty={dirty}
      side={<>
        <PublishBox status={status} saving={saving} isNew={!id} canDelete={isAdmin} onSave={save} onDelete={del} viewHref={`/news/${slug}`}
          extra={<Field label="Data di pubblicazione"><Input type="datetime-local" value={publishedAt} onChange={(e) => touch(setPublishedAt)(e.target.value)} /></Field>} />
        {id && <SocialBox kind="news" title={title} excerpt={excerpt} path={`/news/${slug}`} published={status === "published" && !dirty} cover={cover} plainText={blocksToText(blocks)} />}
        <Box title="Categoria">
          <Select aria-label="Categoria" value={category} onChange={(e) => touch(setCategory)(e.target.value)}>
            {newsCategories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </Select>
        </Box>
        <Box title="Etichette">
          <Input aria-label="Etichette" placeholder="separate da virgola" value={tags} onChange={(e) => touch(setTags)(e.target.value)} />
        </Box>
        <Box title="Progetto collegato">
          <Select aria-label="Progetto collegato" value={projectId} onChange={(e) => touch(setProjectId)(e.target.value)}>
            <option value="">— Nessuno —</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </Select>
        </Box>
        <Box title="Immagine in evidenza"><MediaField label="" value={cover} onChange={(u) => touch(setCover)(u)} /></Box>
      </>}>
      <Input aria-label="Titolo" placeholder="Aggiungi il titolo" value={title} className="!py-3 font-display !text-3xl"
        onChange={(e) => { touch(setTitle)(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
      <div className="flex items-center gap-2 text-[13px] text-ink-soft">
        <span>Indirizzo: /news/</span>
        <Input aria-label="Slug" className="!w-72 !py-1" value={slug} onChange={(e) => { setSlugTouched(true); touch(setSlug)(slugify(e.target.value)); }} />
      </div>
      <BlockEditor value={blocks} onChange={(b) => touch(setBlocks)(b)} />
      <Box title="Riassunto (per elenchi e anteprime)">
        <Textarea aria-label="Riassunto" rows={3} value={excerpt} onChange={(e) => touch(setExcerpt)(e.target.value)} />
      </Box>
    </EditorLayout>
  );
}
