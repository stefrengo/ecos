"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { uploadMedia, type MediaItem } from "@/lib/adminMedia";
import { Btn, Notice } from "./ui";

const isImage = (m: MediaItem) => (m.mime ?? "").startsWith("image/");

// Libreria media in finestra modale: scegli un file già caricato o caricane uno nuovo.
export default function MediaPicker({
  open, onClose, onPick, images = true, multiple = false,
}: {
  open: boolean; onClose: () => void; onPick: (items: MediaItem[]) => void; images?: boolean; multiple?: boolean;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [sel, setSel] = useState<MediaItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabaseBrowser().from("media").select("*").order("created_at", { ascending: false }).limit(120);
    if (error) setErr(error.message); else setItems((data ?? []) as MediaItem[]);
  }, []);
  useEffect(() => { if (open) { setSel([]); setErr(""); load(); } }, [open, load]);

  if (!open) return null;
  const shown = images ? items.filter(isImage) : items;

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try {
      for (const f of Array.from(files)) {
        const m = await uploadMedia(f);
        setItems((p) => [m, ...p]);
        setSel((p) => (multiple ? [...p, m] : [m]));
      }
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
    if (file.current) file.current.value = "";
  };
  const toggle = (m: MediaItem) =>
    setSel((p) => (multiple ? (p.find((x) => x.id === m.id) ? p.filter((x) => x.id !== m.id) : [...p, m]) : [m]));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Libreria media">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#dcdcde] px-5 py-3">
          <h2 className="text-base font-semibold text-ink">Libreria media</h2>
          <button type="button" onClick={onClose} className="text-2xl leading-none text-ink-soft" aria-label="Chiudi">×</button>
        </div>
        <div className="flex items-center gap-3 border-b border-[#dcdcde] bg-[#f6f7f7] px-5 py-3">
          <Btn onClick={() => file.current?.click()} disabled={busy}>{busy ? "Caricamento…" : "Carica file"}</Btn>
          <input ref={file} type="file" hidden multiple={multiple} accept={images ? "image/*" : undefined} onChange={(e) => upload(e.target.files)} />
          <span className="text-xs text-ink-soft">Massimo 15 MB per file.</span>
        </div>
        {err && <div className="px-5 pt-3"><Notice kind="error">{err}</Notice></div>}
        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-4 md:grid-cols-5">
          {shown.length === 0 && <p className="col-span-full py-10 text-center text-sm text-ink-soft">Nessun file. Carica il primo.</p>}
          {shown.map((m) => {
            const on = !!sel.find((x) => x.id === m.id);
            return (
              <button type="button" key={m.id} onClick={() => toggle(m)} aria-pressed={on}
                className={`relative aspect-square overflow-hidden rounded border-2 bg-[#f0f0f1] text-left ${on ? "border-navy ring-2 ring-navy" : "border-transparent"}`}>
                {isImage(m) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.url} alt={m.name ?? ""} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="flex h-full items-center justify-center p-2 text-center text-xs text-ink-soft">{m.name}</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between border-t border-[#dcdcde] px-5 py-3">
          <span className="text-xs text-ink-soft">{sel.length} selezionati</span>
          <div className="flex gap-2">
            <Btn variant="secondary" onClick={onClose}>Annulla</Btn>
            <Btn disabled={sel.length === 0} onClick={() => { onPick(sel); onClose(); }}>Usa selezione</Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
