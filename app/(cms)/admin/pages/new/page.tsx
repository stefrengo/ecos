import PageEditor from "@/components/admin/PageEditor";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "Aggiungi" };

export default async function Page() {
  const u = await requireStaff();
  return <PageEditor initial={null} isAdmin={u.role === "admin"} />;
}
