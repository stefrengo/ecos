import ListScreen from "@/components/admin/ListScreen";
import { requireStaff } from "@/lib/adminAuth";

export const metadata = { title: "projects" };

export default async function Page() {
  const u = await requireStaff();
  return <ListScreen kind="projects" isAdmin={u.role === "admin"} />;
}
