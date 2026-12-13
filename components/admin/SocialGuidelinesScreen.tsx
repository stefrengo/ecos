"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Box, Btn, Field, Input, Notice, Textarea } from "./ui";
import { BASE_RULES, CHANNELS, CHANNEL_LABEL, type Channel, type Guidelines } from "@/lib/socialGuidelines";

export default function SocialGuidelinesScreen({ initial }: { initial: Guidelines }) {
  const [g, setG] = useState<Guidelines>(initial);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (c: Channel, k: keyof Guidelines[Channel], v: string) => setG((p) => ({ ...p, [c]: { ...p[c], [k]: v } }));

  const save = async () => {
    setBusy(true); setRes(null);
    const sb = supabaseBrowser();
    const rows = CHANNELS.map((c) => ({ channel: c, ...g[c], updated_at: new Date().toISOString() }));
    const { error } = await sb.from("social_settings").upsert(rows);
    setRes(error ? { ok: false, text: error.message } : { ok: true, text: "Linee guida salvate: valgono dalla prossima generazione." });
    setBusy(false);
  };

  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-semibold text-ink">Linee guida social</h1>
      <p className="text-[13px] text-ink-soft">Indicazioni che l&apos;IA segue quando scrive i post. Le regole di base su lunghezza e struttura per ogni canale sono già incluse; qui aggiungi tono, hashtag fissi, parole da evitare e firma.</p>
      {CHANNELS.map((c) => (
        <Box key={c} title={CHANNEL_LABEL[c]}>
          <p className="text-[12px] text-ink-soft">Regole di base: {BASE_RULES[c]}</p>
          <Field label="Tono specifico" hint="Es.: più istituzionale, parla di «partner» e «progetto»."><Textarea rows={2} value={g[c].tone} onChange={(e) => set(c, "tone", e.target.value)} /></Field>
          <Field label="Hashtag fissi" hint="Separati da spazio, es.: #ECOS #ErasmusPlus"><Input value={g[c].hashtags} onChange={(e) => set(c, "hashtags", e.target.value)} /></Field>
          <Field label="Parole da evitare"><Input value={g[c].avoid} onChange={(e) => set(c, "avoid", e.target.value)} /></Field>
          <Field label="Riga finale fissa (firma)" hint="Es.: Progetto cofinanziato dal programma Erasmus+ dell'Unione europea."><Input value={g[c].signature} onChange={(e) => set(c, "signature", e.target.value)} /></Field>
          <Field label="Altre indicazioni"><Textarea rows={2} value={g[c].extra} onChange={(e) => set(c, "extra", e.target.value)} /></Field>
        </Box>
      ))}
      <div className="flex items-center gap-3"><Btn disabled={busy} onClick={save}>{busy ? "Salvo…" : "Salva linee guida"}</Btn></div>
      {res && <Notice kind={res.ok ? "ok" : "error"}>{res.text}</Notice>}
    </div>
  );
}
