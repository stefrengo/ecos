"use client";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Box, Btn, Field, Input, Notice, Select } from "./ui";

type P = { id: string; email: string | null; full_name: string | null; role: "admin" | "editor" | "pending"; created_at: string };

export default function UsersScreen({ meId }: { meId: string }) {
  const sb = supabaseBrowser();
  const [users, setUsers] = useState<P[]>([]);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [f, setF] = useState({ email: "", name: "", password: "", role: "editor" });

  const load = useCallback(async () => {
    const { data } = await sb.from("profiles").select("*").order("created_at");
    setUsers((data ?? []) as P[]);
  }, [sb]);
  useEffect(() => { load(); }, [load]);

  const setRole = async (u: P, role: string) => {
    const { error } = await sb.from("profiles").update({ role }).eq("id", u.id);
    setMsg(error ? { kind: "error", text: error.message } : { kind: "ok", text: "Ruolo aggiornato." }); load();
  };
  const remove = async (u: P) => {
    if (!window.confirm(`Eliminare l'utente ${u.email}?`)) return;
    const { error } = await sb.rpc("admin_delete_user", { p_id: u.id });
    setMsg(error ? { kind: "error", text: error.message } : { kind: "ok", text: "Utente eliminato." }); load();
  };
  const create = async () => {
    setMsg(null);
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setMsg({ kind: "error", text: "Email non valida." });
    const { error } = await sb.rpc("admin_create_user", { p_email: f.email, p_password: f.password, p_name: f.name, p_role: f.role });
    if (error) return setMsg({ kind: "error", text: error.message.includes("duplicate") ? "Esiste già un utente con questa email." : error.message });
    setMsg({ kind: "ok", text: `Utente creato. Comunica a ${f.email} la password iniziale: potrà cambiarla da “Il mio profilo”.` });
    setF({ email: "", name: "", password: "", role: "editor" }); load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-[23px] font-normal text-ink">Utenti</h1>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <div className="overflow-x-auto rounded border border-[#c3c4c7] bg-white">
        <table className="w-full text-left text-[14px]">
          <thead><tr className="border-b border-[#c3c4c7] text-[13px]"><th className="px-4 py-2.5">Nome</th><th className="px-4 py-2.5">Email</th><th className="px-4 py-2.5">Ruolo</th><th className="px-4 py-2.5"></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-[#f0f0f1]">
                <td className="px-4 py-3 font-semibold">{u.full_name || "—"}</td>
                <td className="px-4 py-3 text-ink-soft">{u.email}</td>
                <td className="px-4 py-3">
                  <Select aria-label={`Ruolo di ${u.email}`} className="!w-44 !py-1" value={u.role} disabled={u.id === meId} onChange={(e) => setRole(u, e.target.value)}>
                    <option value="admin">Amministratore</option><option value="editor">Editor</option><option value="pending">Senza accesso</option>
                  </Select>
                </td>
                <td className="px-4 py-3 text-right">{u.id !== meId && <Btn variant="link" className="!text-[#b32d2e]" onClick={() => remove(u)}>Elimina</Btn>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Box title="Aggiungi un nuovo utente" className="max-w-2xl">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nome e cognome"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Email"><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
          <Field label="Password iniziale" hint="Almeno 10 caratteri."><Input type="text" autoComplete="off" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
          <Field label="Ruolo"><Select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="editor">Editor (scrive e pubblica)</option><option value="admin">Amministratore (tutto)</option></Select></Field>
        </div>
        <Btn onClick={create}>Crea utente</Btn>
      </Box>
      <p className="max-w-2xl text-xs text-ink-soft">Editor: può creare e modificare news, pagine, progetti e caricare media, ma non eliminare contenuti né gestire gli utenti. Amministratore: può fare tutto.</p>
    </div>
  );
}
