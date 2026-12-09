"use client";
import { supabaseBrowser } from "@/lib/supabase/client";

export async function saveRow(table: "posts" | "pages" | "projects", id: string | null, payload: Record<string, unknown>) {
  const sb = supabaseBrowser();
  if (id) {
    const { error } = await sb.from(table).update(payload).eq("id", id);
    return { id, error: error?.message ?? null };
  }
  const { data: u } = await sb.auth.getUser();
  const { data, error } = await sb.from(table).insert({ ...payload, created_by: u.user?.id }).select("id").single();
  return { id: (data?.id as string) ?? null, error: error ? (error.code === "23505" ? "Esiste già un contenuto con questo indirizzo (slug)." : error.message) : null };
}

export async function deleteRow(table: "posts" | "pages" | "projects", id: string) {
  const { error } = await supabaseBrowser().from(table).delete().eq("id", id);
  return error?.message ?? null;
}
