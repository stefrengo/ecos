"use client";
import { useEffect, useRef, useState } from "react";
import { blockTypes, newBlock, type Block, type BlockType } from "@/lib/blocks";
import MediaPicker from "./MediaPicker";
import { Btn, Input, Select, Textarea } from "./ui";

function RichText({ html, onChange, onEnter, autoFocus }: { html: string; onChange: (h: string) => void; onEnter: () => void; autoFocus: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (ref.current) { ref.current.innerHTML = html; if (autoFocus) ref.current.focus(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const cmd = (c: string, v?: string) => { document.execCommand(c, false, v); if (ref.current) onChange(ref.current.innerHTML); };
  return (
    <div>
      {focused && (
        <div className="mb-1 flex gap-1" onMouseDown={(e) => e.preventDefault()}>
          <button type="button" className="h-7 w-7 rounded border border-[#c3c4c7] bg-white text-sm font-bold" onClick={() => cmd("bold")} aria-label="Grassetto">B</button>
          <button type="button" className="h-7 w-7 rounded border border-[#c3c4c7] bg-white text-sm italic" onClick={() => cmd("italic")} aria-label="Corsivo">I</button>
          <button type="button" className="h-7 rounded border border-[#c3c4c7] bg-white px-2 text-xs" onClick={() => { const u = window.prompt("Indirizzo del link (https://…)"); if (u) cmd("createLink", u); }}>Link</button>
          <button type="button" className="h-7 rounded border border-[#c3c4c7] bg-white px-2 text-xs" onClick={() => cmd("unlink")}>Togli link</button>
        </div>
      )}
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder="Scrivi qui il testo…"
        className="min-h-[2.2rem] rounded px-1 py-1 text-[16px] leading-relaxed text-ink outline-none empty:before:text-ink-soft/60 empty:before:content-[attr(data-placeholder)]"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onEnter(); } }}
        onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
      />
    </div>
  );
}

export default function BlockEditor({ value, onChange }: { value: Block[]; onChange: (b: Block[]) => void }) {
  const [focusId, setFocusId] = useState<string | null>(null);
  const [menuAt, setMenuAt] = useState<number | null>(null);
  const [picker, setPicker] = useState<{ id: string; mode: "image" | "gallery" } | null>(null);

  const update = (id: string, patch: Partial<Block>) => onChange(value.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)));
  const insert = (index: number, type: BlockType) => {
    const b = newBlock(type);
    onChange([...value.slice(0, index), b, ...value.slice(index)]);
    setFocusId(b.id); setMenuAt(null);
  };
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= value.length) return;
    const c = [...value]; [c[i], c[j]] = [c[j], c[i]]; onChange(c);
  };
  const remove = (i: number) => onChange(value.filter((_, k) => k !== i));
  const dup = (i: number) => { const c = { ...value[i], id: newBlock("separator").id } as Block; onChange([...value.slice(0, i + 1), c, ...value.slice(i + 1)]); };

  const Inserter = ({ at }: { at: number }) => (
    <div className="relative flex justify-center py-0.5">
      <button type="button" onClick={() => setMenuAt(menuAt === at ? null : at)} aria-label="Aggiungi blocco"
        className="h-6 w-6 rounded-full border border-[#c3c4c7] bg-white text-base leading-none text-navy opacity-40 hover:opacity-100 focus:opacity-100">+</button>
      {menuAt === at && (
        <div className="absolute top-8 z-20 grid w-72 grid-cols-3 gap-1 rounded border border-[#c3c4c7] bg-white p-2 shadow-lg">
          {blockTypes.map((t) => (
            <button type="button" key={t.type} onClick={() => insert(at, t.type)} className="flex flex-col items-center gap-1 rounded p-2 text-xs text-ink hover:bg-navy-light">
              <span className="text-lg" aria-hidden="true">{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="rounded border border-[#c3c4c7] bg-white p-4">
      {value.length === 0 && <p className="py-6 text-center text-sm text-ink-soft">Nessun blocco. Premi “+” per cominciare a scrivere.</p>}
      <Inserter at={0} />
      {value.map((b, i) => (
        <div key={b.id}>
          <div className="group relative rounded border border-transparent px-3 py-2 focus-within:border-navy hover:border-[#dcdcde]">
            <div className="absolute -top-3 right-2 z-10 hidden gap-0.5 rounded border border-[#c3c4c7] bg-white text-xs shadow-sm group-focus-within:flex group-hover:flex">
              <button type="button" className="px-2 py-1 hover:bg-navy-light" onClick={() => move(i, -1)} aria-label="Sposta su">↑</button>
              <button type="button" className="px-2 py-1 hover:bg-navy-light" onClick={() => move(i, 1)} aria-label="Sposta giù">↓</button>
              <button type="button" className="px-2 py-1 hover:bg-navy-light" onClick={() => dup(i)} aria-label="Duplica">⧉</button>
              <button type="button" className="px-2 py-1 text-[#b32d2e] hover:bg-[#fcf0f1]" onClick={() => remove(i)} aria-label="Elimina blocco">✕</button>
            </div>

            {b.type === "paragraph" && (
              <RichText html={b.html} autoFocus={focusId === b.id} onChange={(h) => update(b.id, { html: h })} onEnter={() => insert(i + 1, "paragraph")} />
            )}
            {b.type === "heading" && (
              <div className="flex items-center gap-2">
                <Select aria-label="Livello titolo" className="!w-20" value={b.level} onChange={(e) => update(b.id, { level: Number(e.target.value) as 2 | 3 | 4 })}>
                  <option value={2}>H2</option><option value={3}>H3</option><option value={4}>H4</option>
                </Select>
                <Input autoFocus={focusId === b.id} placeholder="Titolo" value={b.text} onChange={(e) => update(b.id, { text: e.target.value })} className="font-display !text-xl" />
              </div>
            )}
            {b.type === "image" && (
              <div className="space-y-2">
                {b.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.url} alt={b.alt} className="max-h-72 rounded border border-[#dcdcde]" />
                ) : (
                  <Btn variant="secondary" onClick={() => setPicker({ id: b.id, mode: "image" })}>Scegli immagine…</Btn>
                )}
                {b.url && <Btn variant="link" onClick={() => setPicker({ id: b.id, mode: "image" })}>Cambia immagine</Btn>}
                <Input placeholder="Testo alternativo (per accessibilità)" value={b.alt} onChange={(e) => update(b.id, { alt: e.target.value })} />
                <Input placeholder="Didascalia (facoltativa)" value={b.caption} onChange={(e) => update(b.id, { caption: e.target.value })} />
              </div>
            )}
            {b.type === "list" && (
              <div className="space-y-2">
                <Select aria-label="Tipo di elenco" className="!w-48" value={b.ordered ? "o" : "u"} onChange={(e) => update(b.id, { ordered: e.target.value === "o" })}>
                  <option value="u">Elenco puntato</option><option value="o">Elenco numerato</option>
                </Select>
                <Textarea rows={Math.max(3, b.items.length + 1)} placeholder="Una voce per riga" value={b.items.join("\n")} onChange={(e) => update(b.id, { items: e.target.value.split("\n") })} />
              </div>
            )}
            {b.type === "quote" && (
              <div className="space-y-2">
                <Textarea rows={3} placeholder="Testo della citazione" value={b.text} onChange={(e) => update(b.id, { text: e.target.value })} className="font-display !text-lg" />
                <Input placeholder="Autore (facoltativo)" value={b.cite} onChange={(e) => update(b.id, { cite: e.target.value })} />
              </div>
            )}
            {b.type === "button" && (
              <div className="grid gap-2 sm:grid-cols-[1fr,1.4fr,9rem]">
                <Input placeholder="Testo del pulsante" value={b.label} onChange={(e) => update(b.id, { label: e.target.value })} />
                <Input placeholder="Indirizzo (https://… oppure /pagina)" value={b.url} onChange={(e) => update(b.id, { url: e.target.value })} />
                <Select aria-label="Stile" value={b.variant} onChange={(e) => update(b.id, { variant: e.target.value as "primary" | "outline" })}>
                  <option value="primary">Pieno</option><option value="outline">Contorno</option>
                </Select>
              </div>
            )}
            {b.type === "video" && (
              <Input placeholder="Indirizzo del video YouTube o Vimeo" value={b.url} onChange={(e) => update(b.id, { url: e.target.value })} />
            )}
            {b.type === "gallery" && (
              <div className="space-y-2">
                <div className="grid grid-cols-4 gap-2">
                  {b.images.map((im, k) => (
                    <div key={k} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={im.url} alt="" className="aspect-square w-full rounded object-cover" />
                      <button type="button" className="absolute right-1 top-1 rounded bg-white px-1.5 text-xs shadow" aria-label="Rimuovi immagine" onClick={() => update(b.id, { images: b.images.filter((_, j) => j !== k) })}>✕</button>
                    </div>
                  ))}
                </div>
                <Btn variant="secondary" onClick={() => setPicker({ id: b.id, mode: "gallery" })}>Aggiungi immagini…</Btn>
              </div>
            )}
            {b.type === "separator" && <hr className="my-2 border-[#8c97a3]" />}
          </div>
          <Inserter at={i + 1} />
        </div>
      ))}

      <MediaPicker
        open={!!picker}
        multiple={picker?.mode === "gallery"}
        onClose={() => setPicker(null)}
        onPick={(items) => {
          if (!picker) return;
          const cur = value.find((b) => b.id === picker.id);
          if (picker.mode === "image") update(picker.id, { url: items[0].url, alt: (cur && cur.type === "image" && cur.alt) || (items[0].name ?? "").replace(/\.[^.]+$/, "") });
          else if (cur && cur.type === "gallery") update(picker.id, { images: [...cur.images, ...items.map((m) => ({ url: m.url, alt: "" }))] });
        }}
      />
    </div>
  );
}
