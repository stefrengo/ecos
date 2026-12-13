import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const GRAPH = "https://graph.facebook.com/v21.0";

async function isStaff() {
  const sb = supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return 401;
  const { data: p } = await sb.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
  return p && (p.role === "admin" || p.role === "editor") ? 200 : 403;
}

// Quali canali sono collegati (solo true/false: i token non escono mai dal server).
export async function GET() {
  const s = await isStaff();
  if (s !== 200) return NextResponse.json({ error: "Non autorizzato" }, { status: s });
  const fb = !!(process.env.META_PAGE_ID && process.env.META_PAGE_TOKEN);
  return NextResponse.json({ facebook: fb, instagram: fb && !!process.env.META_IG_USER_ID, linkedin: false });
}

type GraphRes = { id?: string; error?: { message?: string } };
async function graph(path: string, params: Record<string, string>): Promise<GraphRes> {
  const r = await fetch(`${GRAPH}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...params, access_token: process.env.META_PAGE_TOKEN as string }),
  });
  return (await r.json()) as GraphRes;
}

export async function POST(req: Request) {
  const s = await isStaff();
  if (s !== 200) return NextResponse.json({ error: "Non autorizzato" }, { status: s });

  let b: { channel?: string; text?: string; url?: string; image?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Richiesta non valida" }, { status: 400 }); }
  const text = String(b.text ?? "").trim().slice(0, 5000);
  const url = String(b.url ?? "");
  const image = String(b.image ?? "");
  if (!text) return NextResponse.json({ error: "Testo vuoto" }, { status: 400 });

  const page = process.env.META_PAGE_ID, tok = process.env.META_PAGE_TOKEN, ig = process.env.META_IG_USER_ID;
  try {
    if (b.channel === "facebook") {
      if (!page || !tok) return NextResponse.json({ error: "Facebook non è ancora collegato." }, { status: 409 });
      const j = await graph(`/${page}/feed`, { message: text, ...(/^https?:\/\//.test(url) ? { link: url } : {}) });
      if (!j.id) return NextResponse.json({ error: j.error?.message ?? "Facebook ha rifiutato il post." }, { status: 502 });
      return NextResponse.json({ ok: true, id: j.id, link: `https://www.facebook.com/${j.id}` });
    }
    if (b.channel === "instagram") {
      if (!page || !tok || !ig) return NextResponse.json({ error: "Instagram non è ancora collegato." }, { status: 409 });
      if (!/^https:\/\//.test(image)) return NextResponse.json({ error: "Serve un'immagine in evidenza pubblica (https)." }, { status: 400 });
      const c = await graph(`/${ig}/media`, { image_url: image, caption: text.slice(0, 2200) });
      if (!c.id) return NextResponse.json({ error: c.error?.message ?? "Instagram non ha accettato l'immagine." }, { status: 502 });
      // il contenitore può richiedere qualche secondo per essere pronto
      let pub: GraphRes = {};
      for (let i = 0; i < 6; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        pub = await graph(`/${ig}/media_publish`, { creation_id: c.id });
        if (pub.id) break;
      }
      if (!pub.id) return NextResponse.json({ error: pub.error?.message ?? "Instagram non ha completato la pubblicazione." }, { status: 502 });
      return NextResponse.json({ ok: true, id: pub.id });
    }
    return NextResponse.json({ error: "Canale non supportato per la pubblicazione diretta." }, { status: 400 });
  } catch (e) {
    console.error("social publish failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Errore di rete durante la pubblicazione." }, { status: 502 });
  }
}
