import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string; name: string; role: "admin" | "editor" };

// Verifica lato server: senza sessione valida e ruolo admin/editor si torna a /login.
export async function requireStaff(): Promise<AdminUser> {
  const sb = supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect("/login");
  const { data: p } = await sb.from("profiles").select("role,full_name,email").eq("id", data.user.id).maybeSingle();
  if (!p || (p.role !== "admin" && p.role !== "editor")) redirect("/login?no-access=1");
  return { id: data.user.id, email: p.email ?? data.user.email ?? "", name: p.full_name ?? "", role: p.role };
}

export async function requireAdmin(): Promise<AdminUser> {
  const u = await requireStaff();
  if (u.role !== "admin") redirect("/admin");
  return u;
}
