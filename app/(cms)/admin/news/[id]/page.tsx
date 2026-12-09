import { notFound } from "next/navigation";
import PostEditor from "@/components/admin/PostEditor";
import { requireStaff } from "@/lib/adminAuth";
import { supabaseServer } from "@/lib/supabase/server";

export const metadata = { title: "Modifica" };

export default async function Page({ params }: { params: { id: string } }) {
  const u = await requireStaff();
  const { data } = await supabaseServer().from("posts").select("*").eq("id", params.id).maybeSingle();
  if (!data) notFound();
  return <PostEditor initial={data} isAdmin={u.role === "admin"} />;
}
