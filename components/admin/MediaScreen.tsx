"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { uploadMedia, type MediaItem } from "@/lib/adminMedia";
import { Btn, Notice } from "./ui";

export default function MediaScreen({ isAdmin }: { isAdmin: boolean }) {
  const sb = supabaseBrowser();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const load = useCallback(async () => {
    const { data } = await sb.from("media").select("*").order("created_at", { ascending: false }).limit(300);
    setItems((data ?? []) as MediaItem[]);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setMsg(null);
    try { for (const f of Array.from(files)) await uploadMedia(f); setMsg({ kind: "ok", text: "File caricati." }); await load(); }
    catch (e) { setMsg({ kind: "error", text: (e as Error).message }); }
    setBusy(false); if (file.current) file.current.value = "";
  };
  const del = async (m: MediaItem) => {
    if (!window.confirm("Eliminare questo file? Le pagine che lo usano resteranno senza immagine.")) return;
    const path = m.url.split("/object/public/media/")[1];
    if (path) await sb.storage.from("media").remove([decodeURIComponent(path)]);
    const { error } = await sb.from("media").delete().eq("id", m.id);
    setMsg(error ? { kind: "error", text: error.message } : { kind: "ok", text: "File eliminato." }); load();
  };

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <h1 className="text-[23px] font-normal text-ink">Media</h1>
        <Btn variant="secondary" disabled={busy} onClick={() => file.current?.click()}>{busy ? "Caricamento…" : "Aggiungi nuovo"}</Btn>
        <input ref={file} type="file" hidden multiple onChange={(e) => upload(e.target.files)} />
      </div>
      {msg && <div className="mb-3"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {items.length === 0 && <p className="col-span-full rounded border border-dashed border-[#c3c4c7] bg-white p-10 text-center text-sm text-ink-soft">Nessun file caricato.</p>}
        {items.map((m) => (
          <figure key={m.id} className="overflow-hidden rounded border border-[#c3c4c7] bg-white">
            <div className="flex aspect-square items-center justify-center bg-[#f0f0f1]">
              {(m.mime ?? "").startsWith("image/") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt={m.name ?? ""} className="h-full w-full object-cover" loading="lazy" />
              ) : <span className="p-2 text-center text-xs text-ink-soft">{m.name}</span>}
            </div>
            <figcaption className="space-y-1 p-2 text-[12px]">
              <p className="truncate font-semibold" title={m.name ?? ""}>{m.name}</p>
              <div className="flex gap-3">
                <button type="button" className="text-navy underline" onClick={() => navigator.clipboard.writeText(m.url).then(() => setMsg({ kind: "ok", text: "Indirizzo copiato." }))}>Copia link</button>
                {isAdmin && <button type="button" className="text-[#b32d2e] underline" onClick={() => del(m)}>Elimina</button>}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
