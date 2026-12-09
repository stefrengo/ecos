"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { asBlocks, blocksToText, slugify, type Block } from "@/lib/blocks";
import SocialBox from "./SocialBox";
import { saveRow, deleteRow } from "@/lib/adminSave";
import BlockEditor from "./BlockEditor";
import EditorLayout from "./EditorLayout";
import PublishBox from "./PublishBox";
import { Input } from "./ui";

export type PageRow = { id: string; slug: string; title: string; content: unknown; status: "draft" | "published" };

// Indirizzi già usati dal sito: una pagina creata qui non può chiamarsi così.
const RESERVED = ["admin", "login", "it", "en", "news", "progetti", "chi-siamo", "contatti", "privacy", "cookie-policy", "landing", "happy-club", "area-riservata", "comitato-scientifico", "cooperation-partnership", "formazione-mobilita-europea", "cooperazione-sviluppo", "artemis", "sphere", "same", "msds", "api"];

export default function PageEditor({ initial, isAdmin }: { initial: PageRow | null; isAdmin: boolean }) {
  const router = useRouter();
  const [id, setId] = useState(initial?.id ?? null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!initial);
  const [blocks, setBlocks] = useState<Block[]>(asBlocks(initial?.content));
  const [status, setStatus] = useState<"draft" | "published">(initial?.status ?? "draft");
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const save = async (next: "draft" | "published") => {
    const finalSlug = slugify(slug || title);
    if (!title.trim()) return setNotice({ kind: "error", text: "Inserisci un titolo." });
    if (RESERVED.includes(finalSlug)) return setNotice({ kind: "error", text: `L'indirizzo “${finalSlug}” è riservato al sito: scegline un altro.` });
    setSaving(true); setNotice(null);
    const r = await saveRow("pages", id, { title: title.trim(), slug: finalSlug, content: blocks, status: next });
    setSaving(false);
    if (r.error || !r.id) return setNotice({ kind: "error", text: r.error ?? "Salvataggio non riuscito." });
    setSlug(finalSlug); setStatus(next); setDirty(false);
    setNotice({ kind: "ok", text: next === "published" ? "Pagina pubblicata." : "Bozza salvata." });
    if (!id) { setId(r.id); router.replace(`/admin/pages/${r.id}`); }
    router.refresh();
  };
  const del = async () => {
    if (!id || !window.confirm("Eliminare definitivamente questa pagina?")) return;
    const e = await deleteRow("pages", id);
    if (e) setNotice({ kind: "error", text: e }); else router.push("/admin/pages");
  };

  return (
    <EditorLayout heading={id ? "Modifica pagina" : "Aggiungi pagina"} backHref="/admin/pages" backLabel="Tutte le pagine" notice={notice} dirty={dirty}
      side={<>
        <PublishBox status={status} saving={saving} isNew={!id} canDelete={isAdmin} onSave={save} onDelete={del} viewHref={`/${slug}`} />
        {id && <SocialBox kind="pagina" title={title} excerpt="" path={`/${slug}`} published={status === "published" && !dirty} cover={(blocks.find((b) => b.type === "image") as { url?: string } | undefined)?.url ?? null} plainText={blocksToText(blocks)} />}
      </>}>
      <Input aria-label="Titolo" placeholder="Aggiungi il titolo" value={title} className="!py-3 font-display !text-3xl"
        onChange={(e) => { setTitle(e.target.value); setDirty(true); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
      <div className="flex items-center gap-2 text-[13px] text-ink-soft">
        <span>Indirizzo: /</span>
        <Input aria-label="Slug" className="!w-72 !py-1" value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); setDirty(true); }} />
      </div>
      <BlockEditor value={blocks} onChange={(b) => { setBlocks(b); setDirty(true); }} />
    </EditorLayout>
  );
}
