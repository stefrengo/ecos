import { notFound } from "next/navigation";
import PageEditor from "@/components/admin/PageEditor";
import { requireStaff } from "@/lib/adminAuth";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata = { title: "Modifica" };

export default async function Page({ params }: { params: { id: string } }) {
  const u = await requireStaff();
  const { data } = await supabaseServer().from("pages").select("*").eq("id", params.id).maybeSingle();
  if (!data) notFound();
  return <PageEditor initial={data} isAdmin={u.role === "admin"} />;
}
