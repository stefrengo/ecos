"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Box, Btn, Field, Input, Notice } from "./ui";

export default function ProfileScreen({ email, name, id }: { email: string; name: string; id: string }) {
  const sb = supabaseBrowser();
  const [n, setN] = useState(name);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const saveName = async () => {
    const { error } = await sb.from("profiles").update({ full_name: n }).eq("id", id);
    setMsg(error ? { kind: "error", text: error.message } : { kind: "ok", text: "Nome aggiornato." });
  };
  const savePw = async () => {
    if (pw.length < 10) return setMsg({ kind: "error", text: "La password deve avere almeno 10 caratteri." });
    if (pw !== pw2) return setMsg({ kind: "error", text: "Le due password non coincidono." });
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) return setMsg({ kind: "error", text: error.message });
    setPw(""); setPw2(""); setMsg({ kind: "ok", text: "Password aggiornata." });
  };
  return (
    <div className="max-w-xl space-y-5">
      <h1 className="text-[23px] font-normal text-ink">Il mio profilo</h1>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <Box title="Dati">
        <Field label="Email"><Input value={email} disabled /></Field>
        <Field label="Nome e cognome"><Input value={n} onChange={(e) => setN(e.target.value)} /></Field>
        <Btn onClick={saveName}>Salva</Btn>
      </Box>
      <Box title="Cambia password">
        <Field label="Nuova password" hint="Almeno 10 caratteri."><Input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <Field label="Ripeti la nuova password"><Input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} /></Field>
        <Btn onClick={savePw}>Aggiorna password</Btn>
      </Box>
    </div>
  );
}
