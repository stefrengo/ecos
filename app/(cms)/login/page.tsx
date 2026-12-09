"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState(sp.get("no-access") ? "Questo account non ha ancora i permessi per accedere. Contatta un amministratore." : "");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const sb = supabaseBrowser();
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password: pw });
    if (error || !data.user) { setBusy(false); setErr("Email o password non corrette."); return; }
    const { data: p } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (!p || (p.role !== "admin" && p.role !== "editor")) {
      await sb.auth.signOut(); setBusy(false);
      setErr("Questo account non ha ancora i permessi per accedere. Contatta un amministratore."); return;
    }
    router.replace("/admin"); router.refresh();
  };

  const cls = "w-full rounded border border-[#8c97a3] bg-white px-3 py-2.5 text-[16px] text-ink shadow-inner focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy";
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f0f2f4] px-4 py-10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/ecos-logo.png" alt="ECOS" className="mb-6 h-14 w-auto" />
      <form onSubmit={submit} className="w-full max-w-[340px] rounded border border-[#c3c4c7] border-t-4 border-t-pink bg-white p-6 shadow-sm">
        {err && <p role="alert" className="mb-4 rounded border-l-4 border-[#d63638] bg-[#fcf0f1] px-3 py-2 text-[13px] text-ink">{err}</p>}
        <label className="mb-1 block text-[14px] text-ink" htmlFor="email">Email</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${cls} mb-4`} />
        <label className="mb-1 block text-[14px] text-ink" htmlFor="pw">Password</label>
        <div className="relative mb-4">
          <input id="pw" type={show ? "text" : "password"} autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} className={`${cls} pr-16`} />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 text-[12px] text-navy underline">{show ? "Nascondi" : "Mostra"}</button>
        </div>
        <button type="submit" disabled={busy} className="w-full rounded bg-navy px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-navy-dark disabled:opacity-60">
          {busy ? "Accesso in corso…" : "Accedi"}
        </button>
        <p className="mt-4 text-[12px] leading-relaxed text-ink-soft">Password dimenticata? Chiedi a un amministratore di impostarne una nuova.</p>
      </form>
      <a href="/" className="mt-5 text-[13px] text-navy underline">← Torna al sito ECOS</a>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginForm /></Suspense>;
}
