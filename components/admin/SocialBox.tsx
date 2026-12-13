"use client";
import { useEffect, useState } from "react";
import { Box, Btn, Textarea } from "./ui";
import { templateDrafts, type SocialDraft } from "@/lib/socialText";

type Ch = "linkedin" | "facebook" | "instagram";
const META: Record<Ch, { label: string; max: number }> = {
  linkedin: { label: "LinkedIn", max: 3000 },
  facebook: { label: "Facebook", max: 5000 },
  instagram: { label: "Instagram", max: 2200 },
};

// Crea una bozza di post per ogni social, l'utente la modifica e la approva, poi la pubblica
// con un clic (finestra di condivisione del social). La pubblicazione automatica diretta
// arriverà quando saranno collegati gli account.
export default function SocialBox({ title, excerpt, path, published, cover, plainText, kind }: {
  title: string; excerpt: string; path: string; published: boolean; cover: string | null; plainText: string; kind: string;
}) {
  const [d, setD] = useState<SocialDraft | null>(null);
  const [ok, setOk] = useState<Record<Ch, boolean>>({ linkedin: false, facebook: false, instagram: false });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [linked, setLinked] = useState<Record<Ch, boolean>>({ linkedin: false, facebook: false, instagram: false });
  const [done, setDone] = useState<Record<Ch, string>>({ linkedin: "", facebook: "", instagram: "" });
  useEffect(() => { fetch("/api/social/publish").then((r) => (r.ok ? r.json() : null)).then((j) => j && setLinked(j)).catch(() => {}); }, []);
  const url = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;

  const regen = async (c: Ch) => {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/social/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, excerpt, url, text: plainText, kind, only: c }) });
      if (!r.ok) throw new Error("Errore nella generazione.");
      const j = await r.json();
      if (j[c]) { edit(c, j[c]); setMsg(j.warning ?? `Nuova bozza ${META[c].label} pronta.`); }
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };
  const generate = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/social/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, excerpt, url, text: plainText, kind }) });
      if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? "Sessione scaduta: accedi di nuovo." : "Errore nella generazione.");
      const j = await r.json();
      setD({ linkedin: j.linkedin, facebook: j.facebook, instagram: j.instagram });
      setOk({ linkedin: false, facebook: false, instagram: false });
      setMsg(j.warning ?? "Bozze pronte: controllale, modificale e approvale.");
    } catch (e) {
      setD(templateDrafts({ title, excerpt, url }));
      setMsg((e as Error).message + " Ti propongo un testo base.");
    }
    setBusy(false);
  };
  const edit = (c: Ch, v: string) => { setD((p) => (p ? { ...p, [c]: v } : p)); setOk((p) => ({ ...p, [c]: false })); };
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
  const open = (u: string) => window.open(u, "_blank", "noopener,noreferrer");

  const publish = async (c: Ch) => {
    if (!d) return;
    const text = d[c];
    if (linked[c]) {
      setBusy(true); setMsg("Pubblico…");
      try {
        const r = await fetch("/api/social/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ channel: c, text, url, image: cover ?? "" }) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? "Pubblicazione non riuscita.");
        setDone((p) => ({ ...p, [c]: j.link ?? "ok" }));
        setMsg(`Pubblicato su ${META[c].label}.`);
      } catch (e) { setMsg(`${META[c].label}: ${(e as Error).message}`); }
      setBusy(false);
      return;
    }
    const copied = await copy(text);
    if (c === "linkedin") open(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`);
    if (c === "facebook") open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
    if (c === "instagram") open("https://www.instagram.com/");
    setMsg(c === "linkedin" ? "Si è aperta la finestra di LinkedIn con il testo già inserito: controlla e premi Pubblica."
      : copied ? `Testo copiato negli appunti: incollalo nel post su ${META[c].label}.` : "Copia il testo a mano e incollalo nel social.");
  };
  const download = async () => {
    if (!cover) return;
    try {
      const b = await (await fetch(cover)).blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = "post-instagram" + (cover.match(/\.[a-z0-9]+$/i)?.[0] ?? ".jpg"); a.click();
    } catch { open(cover); }
  };

  return (
    <Box title="Condividi sui social">
      {!published ? (
        <p className="text-[13px] text-ink-soft">Pubblica prima il contenuto: il link nei post deve funzionare. Poi qui potrai generare i post.</p>
      ) : !d ? (
        <>
          <p className="text-[13px] text-ink-soft">Genero una bozza di post per LinkedIn, Facebook e Instagram. Tu li controlli, li approvi e li pubblichi.</p>
          <Btn disabled={busy} onClick={generate}>{busy ? "Sto scrivendo…" : "Genera post con l'IA"}</Btn>
        </>
      ) : (
        <div className="space-y-4">
          {(Object.keys(META) as Ch[]).map((c) => (
            <div key={c} className="space-y-1.5">
              <p className="flex justify-between text-[13px] font-semibold text-ink"><span>{META[c].label}</span>
                <span className={`font-normal ${d[c].length > META[c].max ? "text-[#b32d2e]" : "text-ink-soft"}`}>{d[c].length}/{META[c].max}</span></p>
              <Textarea aria-label={`Testo ${META[c].label}`} rows={7} value={d[c]} onChange={(e) => edit(c, e.target.value)} />
              {c === "instagram" && (cover
                ? <div className="flex items-center gap-2 text-[12px]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={cover} alt="" className="h-12 w-12 rounded object-cover" /><button type="button" className="text-navy underline" onClick={download}>Scarica l&apos;immagine per il post</button></div>
                : <p className="text-[12px] text-[#8a5a00]">Instagram richiede un&apos;immagine: imposta l&apos;immagine in evidenza.</p>)}
              <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={ok[c]} onChange={(e) => setOk({ ...ok, [c]: e.target.checked })} /> Ho letto e approvo questo testo</label>
              <div className="flex flex-wrap items-center gap-3">
                <Btn disabled={busy || !!done[c] || !ok[c] || d[c].length > META[c].max || (c === "instagram" && !cover)} onClick={() => publish(c)}>
                  {done[c] ? "Pubblicato ✓" : linked[c] ? `Pubblica ora su ${META[c].label}` : c === "linkedin" ? "Pubblica su LinkedIn" : c === "facebook" ? "Pubblica su Facebook" : "Copia e vai su Instagram"}
                </Btn>
                <button type="button" disabled={busy} className="text-[12px] text-navy underline" onClick={() => regen(c)}>Rigenera solo questo</button>
                {done[c] && done[c] !== "ok" && <a href={done[c]} target="_blank" rel="noopener noreferrer" className="text-[12px] text-navy underline">Apri il post</a>}
              </div>
            </div>
          ))}
          <div className="flex gap-3 border-t border-[#dcdcde] pt-3"><Btn variant="secondary" disabled={busy} onClick={generate}>{busy ? "Sto scrivendo…" : "Rigenera"}</Btn></div>
        </div>
      )}
      {msg && <p role="status" className="text-[12px] text-ink-soft">{msg}</p>}
      <p className="border-t border-[#dcdcde] pt-2 text-[11px] text-ink-soft">
        {linked.facebook ? "Facebook e Instagram: pubblicazione diretta attiva. " : "Facebook e Instagram: pubblicazione diretta disponibile dopo il collegamento degli account. "}
        LinkedIn si apre in una finestra con il testo già inserito.</p>
    </Box>
  );
}
