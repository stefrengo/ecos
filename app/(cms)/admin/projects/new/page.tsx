import ProjectEditor from "@/components/admin/ProjectEditor";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "Aggiungi" };

export default async function Page() {
  const u = await requireStaff();
  return <ProjectEditor initial={null} isAdmin={u.role === "admin"} />;
}
