import { NextResponse } from "next/server";
import { generateText } from "ai";
import { supabaseServer } from "@/lib/supabase/server";
import { templateDrafts } from "@/lib/socialText";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = process.env.AI_GATEWAY_MODEL || "anthropic/claude-haiku-5.5";

const INSTRUCTIONS = `Sei l'addetto ai social di ECOS (European Culture and Sport Organization), organizzazione che lavora su cooperazione internazionale, formazione e mobilità europea, inclusione sociale attraverso sport e cultura.
Scrivi in italiano, con tono caldo, concreto e istituzionale ma umano. Niente enfasi esagerata, niente frasi fatte da marketing, niente "scopri", "non perdere", "imperdibile". Usa solo informazioni presenti nel testo fornito: non inventare dati, date, luoghi o persone.
Produci tre testi, uno per canale:
- linkedin: 600-1000 caratteri, 2-3 brevi paragrafi, tono professionale; chiudi con il link e 3-5 hashtag pertinenti.
- facebook: 250-500 caratteri, tono accessibile, può avere 1 emoji sobria; includi il link.
- instagram: 300-700 caratteri; il link non è cliccabile quindi scrivi "link in bio"; chiudi con 5-8 hashtag pertinenti.
Rispondi SOLO con un oggetto JSON valido nel formato {"linkedin": "...", "facebook": "...", "instagram": "..."}, senza testo prima o dopo.`;

export async function POST(req: Request) {
  // Solo staff autenticato (admin/editor): evita abusi del servizio IA.
  const sb = supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const { data: p } = await sb.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  if (!p || (p.role !== "admin" && p.role !== "editor")) return NextResponse.json({ error: "Non autorizzato" }, { status: 403 });

  let body: { title?: string; excerpt?: string; url?: string; text?: string; kind?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 }); }
  const title = String(body.title ?? "").slice(0, 300);
  const excerpt = String(body.excerpt ?? "").slice(0, 600);
  const url = String(body.url ?? "").slice(0, 400);
  const text = String(body.text ?? "").slice(0, 6000);
  if (!title || !/^https?:\/\//.test(url)) return NextResponse.json({ error: "Titolo e indirizzo sono obbligatori" }, { status: 400 });

  const fallback = templateDrafts({ title, excerpt: excerpt || text.slice(0, 240), url });
  try {
    const { text: out } = await generateText({
      model: MODEL,
      instructions: INSTRUCTIONS,
      prompt: `Tipo di contenuto: ${body.kind ?? "articolo"}\nTitolo: ${title}\nRiassunto: ${excerpt}\nIndirizzo da includere: ${url}\n\nTesto completo:\n${text}`,
      maxOutputTokens: 1500,
    });
    const json = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    const clean = (v: unknown, d: string) => (typeof v === "string" && v.trim() ? v.trim() : d);
    return NextResponse.json({
      linkedin: clean(json.linkedin, fallback.linkedin),
      facebook: clean(json.facebook, fallback.facebook),
      instagram: clean(json.instagram, fallback.instagram),
      ai: true,
    });
  } catch (e) {
    console.error("social generate failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ ...fallback, ai: false, warning: "L'IA non è disponibile in questo momento: ti propongo un testo base da modificare." });
  }
}
