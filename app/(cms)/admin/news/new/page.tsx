import PostEditor from "@/components/admin/PostEditor";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "Aggiungi" };

export default async function Page() {
  const u = await requireStaff();
  return <PostEditor initial={null} isAdmin={u.role === "admin"} />;
}
