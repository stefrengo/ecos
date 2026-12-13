import { NextResponse } from "next/server";
import { generateText } from "ai";
import { supabaseServer } from "@/lib/supabase/server";
import { templateDrafts } from "@/lib/socialText";
import { buildInstructions, CHANNELS, EMPTY_GUIDELINE, type Channel, type Guidelines } from "@/lib/socialGuidelines";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = process.env.AI_GATEWAY_MODEL || "anthropic/claude-haiku-5.5";

async function loadGuidelines(sb: ReturnType<typeof supabaseServer>): Promise<Guidelines> {
  const g: Guidelines = { linkedin: { ...EMPTY_GUIDELINE }, facebook: { ...EMPTY_GUIDELINE }, instagram: { ...EMPTY_GUIDELINE } };
  const { data } = await sb.from("social_settings").select("channel,tone,hashtags,avoid,signature,extra");
  for (const r of data ?? []) if (CHANNELS.includes(r.channel as Channel)) g[r.channel as Channel] = { tone: r.tone, hashtags: r.hashtags, avoid: r.avoid, signature: r.signature, extra: r.extra };
  return g;
}

export async function POST(req: Request) {
  // Solo staff autenticato (admin/editor): evita abusi del servizio IA.
  const sb = supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const { data: p } = await sb.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  if (!p || (p.role !== "admin" && p.role !== "editor")) return NextResponse.json({ error: "Non autorizzato" }, { status: 403 });

  let body: { title?: string; excerpt?: string; url?: string; text?: string; kind?: string; only?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 }); }
  const title = String(body.title ?? "").slice(0, 300);
  const excerpt = String(body.excerpt ?? "").slice(0, 600);
  const url = String(body.url ?? "").slice(0, 400);
  const text = String(body.text ?? "").slice(0, 6000);
  if (!title || !/^https?:\/\//.test(url)) return NextResponse.json({ error: "Titolo e indirizzo sono obbligatori" }, { status: 400 });

  const fallback = templateDrafts({ title, excerpt: excerpt || text.slice(0, 240), url });
  const only = CHANNELS.includes(body.only as Channel) ? (body.only as Channel) : undefined;
  try {
    const guidelines = await loadGuidelines(sb);
    const { text: out } = await generateText({
      model: MODEL,
      instructions: buildInstructions(guidelines, only),
      prompt: `Tipo di contenuto: ${body.kind ?? "articolo"}\nTitolo: ${title}\nRiassunto: ${excerpt}\nIndirizzo da includere: ${url}\n\nTesto completo:\n${text}`,
      maxOutputTokens: 1500,
    });
    const json = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
    const clean = (v: unknown, d: string) => (typeof v === "string" && v.trim() ? v.trim() : d);
    return NextResponse.json({
      linkedin: only && only !== "linkedin" ? null : clean(json.linkedin, fallback.linkedin),
      facebook: only && only !== "facebook" ? null : clean(json.facebook, fallback.facebook),
      instagram: only && only !== "instagram" ? null : clean(json.instagram, fallback.instagram),
      ai: true,
    });
  } catch (e) {
    console.error("social generate failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ ...fallback, ai: false, warning: "L'IA non è disponibile in questo momento: ti propongo un testo base da modificare." });
  }
}
